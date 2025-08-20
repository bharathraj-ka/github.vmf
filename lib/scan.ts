import { scanTaskRepo, findingRepo, realtimeEventRepo } from './db'
import { storage } from './firebase'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { generateId, formatDate, calculateCVSS } from './utils'
import type { ScanTask, Finding, ScanSettings, Artifact } from '@/types'
import axios from 'axios'
import * as cheerio from 'cheerio'

export interface ScanResult {
  task: ScanTask
  findings: Finding[]
  artifacts: Artifact[]
}

export class ScanService {
  private static instance: ScanService

  static getInstance(): ScanService {
    if (!ScanService.instance) {
      ScanService.instance = new ScanService()
    }
    return ScanService.instance
  }

  async scanFile(
    file: File,
    ownerId: string,
    settings: Partial<ScanSettings> = {}
  ): Promise<ScanResult> {
    const taskId = generateId()
    
    // Create scan task
    const task: Omit<ScanTask, 'id'> = {
      type: 'file',
      status: 'pending',
      createdAt: new Date(),
      ownerId,
      settings: {
        includeScreenshots: false,
        includeNetwork: false,
        ...settings
      },
      artifacts: [],
      findings: []
    }

    const createdTask = await scanTaskRepo.create(task)
    
    // Emit realtime event
    await realtimeEventRepo.create({
      id: generateId(),
      type: 'scan_started',
      data: { taskId: createdTask.id, type: 'file', filename: file.name },
      timestamp: new Date(),
      userId: ownerId
    })

    try {
      // Update status to running
      await scanTaskRepo.updateStatus(createdTask.id, 'running')

      // Upload file to storage
      const fileRef = ref(storage, `scans/${createdTask.id}/${file.name}`)
      await uploadBytes(fileRef, file)
      const downloadURL = await getDownloadURL(fileRef)

      // Create artifact
      const artifact: Artifact = {
        id: generateId(),
        type: 'file',
        name: file.name,
        size: file.size,
        mimeType: file.type,
        url: downloadURL,
        createdAt: new Date()
      }

      // Analyze file
      const findings = await this.analyzeFile(file, createdTask.id)
      
      // Update task with results
      await scanTaskRepo.update(createdTask.id, {
        status: 'completed',
        finishedAt: new Date(),
        artifacts: [artifact],
        findings: findings.map(f => f.id)
      })

      // Create findings in database
      await findingRepo.batchCreate(findings)

      // Emit completion event
      await realtimeEventRepo.create({
        id: generateId(),
        type: 'scan_completed',
        data: { 
          taskId: createdTask.id, 
          findingsCount: findings.length,
          severity: findings.reduce((max, f) => Math.max(max, f.severity), 0)
        },
        timestamp: new Date(),
        userId: ownerId
      })

      return {
        task: { ...createdTask, status: 'completed', finishedAt: new Date() },
        findings,
        artifacts: [artifact]
      }

    } catch (error) {
      console.error('File scan failed:', error)
      
      await scanTaskRepo.updateStatus(createdTask.id, 'failed')
      
      await realtimeEventRepo.create({
        id: generateId(),
        type: 'scan_completed',
        data: { taskId: createdTask.id, error: error.message },
        timestamp: new Date(),
        userId: ownerId
      })

      throw error
    }
  }

  async scanUrl(
    url: string,
    ownerId: string,
    settings: Partial<ScanSettings> = {}
  ): Promise<ScanResult> {
    const taskId = generateId()
    
    // Create scan task
    const task: Omit<ScanTask, 'id'> = {
      type: 'url',
      status: 'pending',
      createdAt: new Date(),
      ownerId,
      settings: {
        includeScreenshots: settings.includeScreenshots || false,
        includeNetwork: settings.includeNetwork || false,
        ...settings
      },
      artifacts: [],
      findings: []
    }

    const createdTask = await scanTaskRepo.create(task)

    // Emit realtime event
    await realtimeEventRepo.create({
      id: generateId(),
      type: 'scan_started',
      data: { taskId: createdTask.id, type: 'url', url },
      timestamp: new Date(),
      userId: ownerId
    })

    try {
      // Update status to running
      await scanTaskRepo.updateStatus(createdTask.id, 'running')

      // Fetch and analyze URL
      const { html, response, artifacts } = await this.fetchUrl(url, createdTask.id)
      const findings = await this.analyzeUrl(url, html, response, createdTask.id)

      // Update task with results
      await scanTaskRepo.update(createdTask.id, {
        status: 'completed',
        finishedAt: new Date(),
        artifacts: artifacts.map(a => a.id),
        findings: findings.map(f => f.id)
      })

      // Create findings and artifacts in database
      await findingRepo.batchCreate(findings)

      // Emit completion event
      await realtimeEventRepo.create({
        id: generateId(),
        type: 'scan_completed',
        data: { 
          taskId: createdTask.id, 
          findingsCount: findings.length,
          severity: findings.reduce((max, f) => Math.max(max, f.severity), 0)
        },
        timestamp: new Date(),
        userId: ownerId
      })

      return {
        task: { ...createdTask, status: 'completed', finishedAt: new Date() },
        findings,
        artifacts
      }

    } catch (error) {
      console.error('URL scan failed:', error)
      
      await scanTaskRepo.updateStatus(createdTask.id, 'failed')
      
      await realtimeEventRepo.create({
        id: generateId(),
        type: 'scan_completed',
        data: { taskId: createdTask.id, error: error.message },
        timestamp: new Date(),
        userId: ownerId
      })

      throw error
    }
  }

  private async analyzeFile(file: File, taskId: string): Promise<Finding[]> {
    const findings: Finding[] = []
    const fileContent = await this.readFileContent(file)

    // Basic file type validation
    const allowedTypes = process.env.ALLOWLIST_FILE_TYPES?.split(',') || ['pdf', 'docx', 'txt', 'log', 'csv', 'json', 'zip']
    const fileExtension = file.name.split('.').pop()?.toLowerCase()
    
    if (!allowedTypes.includes(fileExtension || '')) {
      findings.push({
        id: generateId(),
        taskId,
        kind: 'heuristic',
        title: 'Unsupported File Type',
        description: `File type ${fileExtension} is not in the allowed list`,
        evidenceRef: [],
        severity: 3,
        confidence: 0.9,
        iocs: [file.name],
        tags: ['file-type', 'validation'],
        createdAt: new Date(),
        updatedAt: new Date()
      })
    }

    // Check file size
    const maxSize = parseInt(process.env.MAX_UPLOAD_MB || '25') * 1024 * 1024
    if (file.size > maxSize) {
      findings.push({
        id: generateId(),
        taskId,
        kind: 'heuristic',
        title: 'File Size Exceeds Limit',
        description: `File size ${file.size} bytes exceeds maximum allowed size of ${maxSize} bytes`,
        evidenceRef: [],
        severity: 2,
        confidence: 0.9,
        iocs: [file.name],
        tags: ['file-size', 'validation'],
        createdAt: new Date(),
        updatedAt: new Date()
      })
    }

    // Text-based analysis for supported file types
    if (['txt', 'log', 'csv', 'json'].includes(fileExtension || '')) {
      const textFindings = await this.analyzeTextContent(fileContent, taskId)
      findings.push(...textFindings)
    }

    // YARA-like pattern matching (simplified)
    const yaraFindings = await this.runYaraRules(fileContent, taskId)
    findings.push(...yaraFindings)

    // IOC extraction
    const iocFindings = await this.extractIOCs(fileContent, taskId)
    findings.push(...iocFindings)

    return findings
  }

  private async analyzeUrl(
    url: string, 
    html: string, 
    response: any, 
    taskId: string
  ): Promise<Finding[]> {
    const findings: Finding[] = []
    const $ = cheerio.load(html)

    // Check response status
    if (response.status !== 200) {
      findings.push({
        id: generateId(),
        taskId,
        kind: 'heuristic',
        title: 'Non-200 Response Status',
        description: `URL returned status code ${response.status}`,
        evidenceRef: [],
        severity: 2,
        confidence: 0.8,
        iocs: [url],
        tags: ['http-status', 'response'],
        createdAt: new Date(),
        updatedAt: new Date()
      })
    }

    // Check for suspicious patterns in HTML
    const suspiciousPatterns = [
      { pattern: /eval\s*\(/, name: 'JavaScript eval() usage' },
      { pattern: /document\.write/, name: 'document.write() usage' },
      { pattern: /<iframe[^>]*src=/, name: 'Iframe usage' },
      { pattern: /<script[^>]*src=.*\.ru/, name: 'Russian domain script' },
      { pattern: /<script[^>]*src=.*\.cn/, name: 'Chinese domain script' }
    ]

    for (const { pattern, name } of suspiciousPatterns) {
      if (pattern.test(html)) {
        findings.push({
          id: generateId(),
          taskId,
          kind: 'heuristic',
          title: name,
          description: `Found suspicious pattern: ${pattern.source}`,
          evidenceRef: [],
          severity: 5,
          confidence: 0.7,
          iocs: [url],
          tags: ['html-analysis', 'suspicious-pattern'],
          createdAt: new Date(),
          updatedAt: new Date()
        })
      }
    }

    // Check for forms (potential data collection)
    const forms = $('form')
    if (forms.length > 0) {
      findings.push({
        id: generateId(),
        taskId,
        kind: 'heuristic',
        title: 'Form Detection',
        description: `Found ${forms.length} form(s) on the page`,
        evidenceRef: [],
        severity: 3,
        confidence: 0.9,
        iocs: [url],
        tags: ['form-detection', 'data-collection'],
        createdAt: new Date(),
        updatedAt: new Date()
      })
    }

    // Extract and analyze links
    const links = $('a[href]').map((_, el) => $(el).attr('href')).get()
    const externalLinks = links.filter(link => link && !link.startsWith('/') && !link.startsWith('#'))
    
    if (externalLinks.length > 10) {
      findings.push({
        id: generateId(),
        taskId,
        kind: 'heuristic',
        title: 'High Number of External Links',
        description: `Found ${externalLinks.length} external links`,
        evidenceRef: [],
        severity: 4,
        confidence: 0.6,
        iocs: [url, ...externalLinks.slice(0, 5)],
        tags: ['link-analysis', 'external-links'],
        createdAt: new Date(),
        updatedAt: new Date()
      })
    }

    // Text-based analysis
    const textContent = $.text()
    const textFindings = await this.analyzeTextContent(textContent, taskId)
    findings.push(...textFindings)

    return findings
  }

  private async fetchUrl(url: string, taskId: string): Promise<{
    html: string
    response: any
    artifacts: Artifact[]
  }> {
    const artifacts: Artifact[] = []

    try {
      const response = await axios.get(url, {
        timeout: 10000,
        headers: {
          'User-Agent': 'cyberGuard/1.0 (Security Scanner)'
        }
      })

      const html = response.data

      // Create text artifact
      artifacts.push({
        id: generateId(),
        type: 'text',
        name: 'page-content.html',
        size: html.length,
        mimeType: 'text/html',
        content: html,
        createdAt: new Date()
      })

      return { html, response, artifacts }

    } catch (error) {
      console.error('Error fetching URL:', error)
      throw new Error(`Failed to fetch URL: ${error.message}`)
    }
  }

  private async readFileContent(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = reject
      reader.readAsText(file)
    })
  }

  private async analyzeTextContent(content: string, taskId: string): Promise<Finding[]> {
    const findings: Finding[] = []

    // Check for suspicious keywords
    const suspiciousKeywords = [
      'password', 'admin', 'root', 'shell', 'exploit', 'hack',
      'malware', 'virus', 'trojan', 'backdoor', 'keylogger'
    ]

    const foundKeywords = suspiciousKeywords.filter(keyword => 
      content.toLowerCase().includes(keyword.toLowerCase())
    )

    if (foundKeywords.length > 0) {
      findings.push({
        id: generateId(),
        taskId,
        kind: 'heuristic',
        title: 'Suspicious Keywords Detected',
        description: `Found suspicious keywords: ${foundKeywords.join(', ')}`,
        evidenceRef: [],
        severity: 6,
        confidence: 0.5,
        iocs: foundKeywords,
        tags: ['keyword-analysis', 'suspicious-content'],
        createdAt: new Date(),
        updatedAt: new Date()
      })
    }

    return findings
  }

  private async runYaraRules(content: string, taskId: string): Promise<Finding[]> {
    const findings: Finding[] = []

    // Simplified YARA-like rules (in production, use actual YARA engine)
    const rules = [
      {
        name: 'Base64 Encoded Content',
        pattern: /[A-Za-z0-9+/]{50,}={0,2}/g,
        severity: 4,
        description: 'Detected potential base64 encoded content'
      },
      {
        name: 'Hex Encoded Content',
        pattern: /[0-9A-Fa-f]{32,}/g,
        severity: 3,
        description: 'Detected potential hex encoded content'
      },
      {
        name: 'URL Pattern',
        pattern: /https?:\/\/[^\s<>"{}|\\^`\[\]]+/g,
        severity: 2,
        description: 'Detected URL patterns'
      }
    ]

    for (const rule of rules) {
      const matches = content.match(rule.pattern)
      if (matches && matches.length > 0) {
        findings.push({
          id: generateId(),
          taskId,
          kind: 'yara',
          title: rule.name,
          description: rule.description,
          evidenceRef: [],
          severity: rule.severity,
          confidence: 0.7,
          iocs: matches.slice(0, 5), // Limit to first 5 matches
          tags: ['yara-rule', 'pattern-match'],
          createdAt: new Date(),
          updatedAt: new Date()
        })
      }
    }

    return findings
  }

  private async extractIOCs(content: string, taskId: string): Promise<Finding[]> {
    const findings: Finding[] = []

    // IP address extraction
    const ipPattern = /\b(?:[0-9]{1,3}\.){3}[0-9]{1,3}\b/g
    const ips = content.match(ipPattern) || []

    // Domain extraction
    const domainPattern = /\b(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}\b/g
    const domains = content.match(domainPattern) || []

    // Hash extraction (MD5, SHA1, SHA256)
    const hashPatterns = {
      md5: /\b[A-Fa-f0-9]{32}\b/g,
      sha1: /\b[A-Fa-f0-9]{40}\b/g,
      sha256: /\b[A-Fa-f0-9]{64}\b/g
    }

    const hashes: string[] = []
    for (const [type, pattern] of Object.entries(hashPatterns)) {
      const matches = content.match(pattern) || []
      hashes.push(...matches)
    }

    if (ips.length > 0 || domains.length > 0 || hashes.length > 0) {
      findings.push({
        id: generateId(),
        taskId,
        kind: 'ioc',
        title: 'IOC Extraction',
        description: `Extracted ${ips.length} IPs, ${domains.length} domains, ${hashes.length} hashes`,
        evidenceRef: [],
        severity: 5,
        confidence: 0.8,
        iocs: [...ips.slice(0, 10), ...domains.slice(0, 10), ...hashes.slice(0, 10)],
        tags: ['ioc-extraction', 'threat-intel'],
        createdAt: new Date(),
        updatedAt: new Date()
      })
    }

    return findings
  }
}

export const scanService = ScanService.getInstance()