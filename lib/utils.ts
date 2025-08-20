import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string): string {
  const d = new Date(date)
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export function getSeverityColor(severity: number): string {
  if (severity >= 9) return 'severity-critical'
  if (severity >= 7) return 'severity-high'
  if (severity >= 4) return 'severity-medium'
  if (severity >= 1) return 'severity-low'
  return 'severity-info'
}

export function getSeverityLabel(severity: number): string {
  if (severity >= 9) return 'Critical'
  if (severity >= 7) return 'High'
  if (severity >= 4) return 'Medium'
  if (severity >= 1) return 'Low'
  return 'Info'
}

export function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36)
}

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout
  return (...args: Parameters<T>) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

export function isValidUrl(string: string): boolean {
  try {
    new URL(string)
    return true
  } catch (_) {
    return false
  }
}

export function sanitizeFilename(filename: string): string {
  return filename.replace(/[^a-zA-Z0-9.-]/g, '_')
}

export function extractDomain(url: string): string {
  try {
    const urlObj = new URL(url)
    return urlObj.hostname
  } catch {
    return url
  }
}

export function calculateCVSS(metrics: {
  attackVector: string
  attackComplexity: string
  privilegesRequired: string
  userInteraction: string
  scope: string
  confidentiality: string
  integrity: string
  availability: string
}): number {
  // Simplified CVSS v3.1 calculation
  const weights = {
    attackVector: { network: 0.85, adjacent: 0.62, local: 0.55, physical: 0.2 },
    attackComplexity: { low: 0.77, high: 0.44 },
    privilegesRequired: { none: 0.85, low: 0.62, high: 0.27 },
    userInteraction: { none: 0.85, required: 0.62 },
    scope: { unchanged: 6.42, changed: 7.52 },
    confidentiality: { none: 0, low: 0.22, high: 0.56 },
    integrity: { none: 0, low: 0.22, high: 0.56 },
    availability: { none: 0, low: 0.22, high: 0.56 }
  }

  const exploitability = 
    weights.attackVector[metrics.attackVector as keyof typeof weights.attackVector] *
    weights.attackComplexity[metrics.attackComplexity as keyof typeof weights.attackComplexity] *
    weights.privilegesRequired[metrics.privilegesRequired as keyof typeof weights.privilegesRequired] *
    weights.userInteraction[metrics.userInteraction as keyof typeof weights.userInteraction]

  const impact = 
    weights.confidentiality[metrics.confidentiality as keyof typeof weights.confidentiality] +
    weights.integrity[metrics.integrity as keyof typeof weights.integrity] +
    weights.availability[metrics.availability as keyof typeof weights.availability]

  const baseScore = weights.scope[metrics.scope as keyof typeof weights.scope] * impact + exploitability

  return Math.min(10, Math.max(0, baseScore))
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export function retry<T>(
  fn: () => Promise<T>,
  maxAttempts: number = 3,
  delay: number = 1000
): Promise<T> {
  return new Promise((resolve, reject) => {
    let attempts = 0

    const attempt = async () => {
      try {
        attempts++
        const result = await fn()
        resolve(result)
      } catch (error) {
        if (attempts >= maxAttempts) {
          reject(error)
        } else {
          setTimeout(attempt, delay * attempts)
        }
      }
    }

    attempt()
  })
}