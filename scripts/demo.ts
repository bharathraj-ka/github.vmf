#!/usr/bin/env tsx

import { scanService } from '../lib/scan'
import { llmService } from '../lib/llm'
import { realtimeService } from '../lib/realtime'

async function runDemo() {
  console.log('🚀 Starting cyberGuard Demo...\n')

  try {
    // Demo 1: URL Scan
    console.log('📡 Demo 1: URL Scanning')
    console.log('Scanning https://example.com...')
    
    const urlResult = await scanService.scanUrl('https://example.com', 'demo-user')
    console.log(`✅ URL scan completed with ${urlResult.findings.length} findings\n`)

    // Demo 2: File Scan (simulated)
    console.log('📁 Demo 2: File Scanning')
    console.log('Creating sample file for scanning...')
    
    const sampleFile = new File(
      ['This is a sample file with suspicious content: eval("alert(1)") and admin password'],
      'sample.txt',
      { type: 'text/plain' }
    )
    
    const fileResult = await scanService.scanFile(sampleFile, 'demo-user')
    console.log(`✅ File scan completed with ${fileResult.findings.length} findings\n`)

    // Demo 3: AI Chat
    console.log('🤖 Demo 3: AI Assistant')
    console.log('Testing Analyst persona...')
    
    const analystResponse = await llmService.chat([
      {
        id: 'demo-1',
        role: 'user',
        persona: 'Analyst',
        content: 'What are the most common cybersecurity threats today?',
        citations: [],
        createdAt: new Date()
      }
    ], 'Analyst')
    
    console.log('Analyst Response:', analystResponse.content.substring(0, 200) + '...\n')

    console.log('Testing Coach persona...')
    
    const coachResponse = await llmService.chat([
      {
        id: 'demo-2',
        role: 'user',
        persona: 'Coach',
        content: 'How can I protect myself from phishing?',
        citations: [],
        createdAt: new Date()
      }
    ], 'Coach')
    
    console.log('Coach Response:', coachResponse.content.substring(0, 200) + '...\n')

    // Demo 4: Real-time Events
    console.log('⚡ Demo 4: Real-time Events')
    console.log('Emitting sample events...')
    
    await realtimeService.emitEvent({
      id: 'demo-event-1',
      type: 'scan_completed',
      data: {
        taskId: 'demo-task-1',
        findingsCount: 3,
        severity: 7
      },
      timestamp: new Date()
    })
    
    await realtimeService.emitEvent({
      id: 'demo-event-2',
      type: 'finding_detected',
      data: {
        taskId: 'demo-task-1',
        finding: {
          title: 'Suspicious JavaScript Detected',
          severity: 8
        }
      },
      timestamp: new Date()
    })
    
    console.log('✅ Real-time events emitted\n')

    // Demo 5: Threat Classification
    console.log('🔍 Demo 5: Threat Classification')
    console.log('Classifying sample content...')
    
    const classification = await llmService.classifyThreat(
      'This website contains malicious JavaScript that attempts to steal user credentials'
    )
    
    console.log('Classification Result:', classification)
    console.log('✅ Threat classification completed\n')

    console.log('🎉 Demo completed successfully!')
    console.log('\n📊 Summary:')
    console.log(`- URL scans: 1`)
    console.log(`- File scans: 1`)
    console.log(`- AI interactions: 2`)
    console.log(`- Real-time events: 2`)
    console.log(`- Threat classifications: 1`)

  } catch (error) {
    console.error('❌ Demo failed:', error)
    process.exit(1)
  }
}

// Run the demo if this file is executed directly
if (require.main === module) {
  runDemo()
}

export { runDemo }