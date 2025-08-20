import OpenAI from 'openai'
import Anthropic from '@anthropic-ai/sdk'
import type { ChatMessage, Citation } from '@/types'

export interface LLMConfig {
  provider: 'openai' | 'anthropic' | 'ollama'
  apiKey?: string
  model?: string
  baseURL?: string
}

export interface LLMResponse {
  content: string
  citations?: Citation[]
  usage?: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
}

export class LLMService {
  private config: LLMConfig
  private openai?: OpenAI
  private anthropic?: Anthropic

  constructor(config: LLMConfig) {
    this.config = config
    this.initializeProvider()
  }

  private initializeProvider() {
    switch (this.config.provider) {
      case 'openai':
        if (this.config.apiKey) {
          this.openai = new OpenAI({
            apiKey: this.config.apiKey,
            baseURL: this.config.baseURL
          })
        }
        break
      case 'anthropic':
        if (this.config.apiKey) {
          this.anthropic = new Anthropic({
            apiKey: this.config.apiKey,
            baseURL: this.config.baseURL
          })
        }
        break
      case 'ollama':
        // Ollama uses OpenAI-compatible API
        this.openai = new OpenAI({
          apiKey: 'ollama', // Dummy key for Ollama
          baseURL: this.config.baseURL || 'http://localhost:11434/v1'
        })
        break
    }
  }

  async chat(
    messages: ChatMessage[],
    persona: 'Analyst' | 'Coach' = 'Analyst',
    context?: string
  ): Promise<LLMResponse> {
    try {
      switch (this.config.provider) {
        case 'openai':
        case 'ollama':
          return await this.chatWithOpenAI(messages, persona, context)
        case 'anthropic':
          return await this.chatWithAnthropic(messages, persona, context)
        default:
          throw new Error(`Unsupported LLM provider: ${this.config.provider}`)
      }
    } catch (error) {
      console.error('LLM chat error:', error)
      return {
        content: 'I apologize, but I encountered an error processing your request. Please try again.',
        citations: []
      }
    }
  }

  private async chatWithOpenAI(
    messages: ChatMessage[],
    persona: 'Analyst' | 'Coach',
    context?: string
  ): Promise<LLMResponse> {
    if (!this.openai) {
      throw new Error('OpenAI client not initialized')
    }

    const systemPrompt = this.getSystemPrompt(persona, context)
    const model = this.config.model || 'gpt-3.5-turbo'

    const formattedMessages = [
      { role: 'system', content: systemPrompt },
      ...messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }))
    ]

    const response = await this.openai.chat.completions.create({
      model,
      messages: formattedMessages,
      temperature: 0.7,
      max_tokens: 1000,
      stream: false
    })

    const content = response.choices[0]?.message?.content || ''
    const citations = this.extractCitations(content)

    return {
      content: this.removeCitationMarkers(content),
      citations,
      usage: response.usage ? {
        promptTokens: response.usage.prompt_tokens,
        completionTokens: response.usage.completion_tokens,
        totalTokens: response.usage.total_tokens
      } : undefined
    }
  }

  private async chatWithAnthropic(
    messages: ChatMessage[],
    persona: 'Analyst' | 'Coach',
    context?: string
  ): Promise<LLMResponse> {
    if (!this.anthropic) {
      throw new Error('Anthropic client not initialized')
    }

    const systemPrompt = this.getSystemPrompt(persona, context)
    const model = this.config.model || 'claude-3-sonnet-20240229'

    // Convert messages to Anthropic format
    const formattedMessages = messages.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'assistant',
      content: msg.content
    }))

    const response = await this.anthropic.messages.create({
      model,
      max_tokens: 1000,
      system: systemPrompt,
      messages: formattedMessages
    })

    const content = response.content[0]?.text || ''
    const citations = this.extractCitations(content)

    return {
      content: this.removeCitationMarkers(content),
      citations,
      usage: response.usage ? {
        promptTokens: response.usage.input_tokens,
        completionTokens: response.usage.output_tokens,
        totalTokens: response.usage.input_tokens + response.usage.output_tokens
      } : undefined
    }
  }

  private getSystemPrompt(persona: 'Analyst' | 'Coach', context?: string): string {
    const basePrompts = {
      Analyst: `You are a seasoned cybersecurity analyst with deep technical expertise. Your role is to:

1. Provide precise, evidence-based analysis and recommendations
2. Use technical terminology appropriately and explain complex concepts clearly
3. Reference specific security frameworks, tools, and methodologies
4. Map findings to MITRE ATT&CK framework when relevant
5. Provide actionable remediation steps with technical details
6. Cite sources and evidence when making claims
7. Maintain a professional, analytical tone

When analyzing security findings:
- Always consider the context and severity
- Provide specific technical details
- Reference relevant security standards and best practices
- Suggest appropriate tools and techniques for remediation
- Consider the broader threat landscape

${context ? `\nContext: ${context}` : ''}`,

      Coach: `You are a friendly cybersecurity awareness coach who helps non-technical users understand security concepts. Your role is to:

1. Explain security concepts in simple, non-technical terms
2. Use analogies and real-world examples to illustrate points
3. Provide clear, actionable steps that anyone can follow
4. Focus on practical security practices and awareness
5. Avoid technical jargon unless necessary, and explain it when used
6. Be encouraging and supportive, not fear-mongering
7. Provide simple checklists and action items

When discussing security:
- Use everyday analogies to explain technical concepts
- Focus on practical, achievable security measures
- Provide simple step-by-step instructions
- Emphasize the "why" behind security practices
- Be encouraging and build confidence

${context ? `\nContext: ${context}` : ''}`
    }

    return basePrompts[persona]
  }

  private extractCitations(content: string): Citation[] {
    const citations: Citation[] = []
    const citationRegex = /\[([^\]]+)\]/g
    let match

    while ((match = citationRegex.exec(content)) !== null) {
      const citationText = match[1]
      // Parse citation format: [type:id:title]
      const parts = citationText.split(':')
      
      if (parts.length >= 3) {
        citations.push({
          type: parts[0] as any,
          id: parts[1],
          title: parts[2],
          snippet: citationText
        })
      }
    }

    return citations
  }

  private removeCitationMarkers(content: string): string {
    return content.replace(/\[([^\]]+)\]/g, '')
  }

  async summarizeFindings(findings: any[], taskId: string): Promise<string> {
    const context = `Analyzing findings from scan task ${taskId}. Found ${findings.length} findings with severity levels: ${findings.map(f => f.severity).join(', ')}.`
    
    const summaryPrompt = `Please provide a concise summary of the security findings, including:
1. Overall risk assessment
2. Key findings by severity
3. Top 5 most important IOCs
4. Recommended immediate actions
5. MITRE ATT&CK mapping summary

Findings: ${JSON.stringify(findings, null, 2)}`

    const response = await this.chat([
      {
        id: 'summary-request',
        role: 'user',
        persona: 'Analyst',
        content: summaryPrompt,
        citations: [],
        createdAt: new Date()
      }
    ], 'Analyst', context)

    return response.content
  }

  async explainRisk(url: string, findings: any[]): Promise<string> {
    const context = `Explaining risks for URL: ${url}. Found ${findings.length} security findings.`
    
    const explanationPrompt = `Please explain the security risks of this website in simple terms for a non-technical user. Include:
1. A 90-second explanation of why this site might be risky
2. A 5-point checklist of what to watch out for
3. Simple safety recommendations
4. When to avoid using this site

URL: ${url}
Findings: ${JSON.stringify(findings, null, 2)}`

    const response = await this.chat([
      {
        id: 'explanation-request',
        role: 'user',
        persona: 'Coach',
        content: explanationPrompt,
        citations: [],
        createdAt: new Date()
      }
    ], 'Coach', context)

    return response.content
  }

  async generateRemediationSteps(finding: any): Promise<string[]> {
    const context = `Generating remediation steps for finding: ${finding.title} (Severity: ${finding.severity})`
    
    const remediationPrompt = `Please provide 3-5 specific, actionable remediation steps for this security finding. Each step should be:
1. Clear and specific
2. Actionable by a security team
3. Include relevant tools or commands where appropriate
4. Prioritized by effectiveness

Finding: ${JSON.stringify(finding, null, 2)}`

    const response = await this.chat([
      {
        id: 'remediation-request',
        role: 'user',
        persona: 'Analyst',
        content: remediationPrompt,
        citations: [],
        createdAt: new Date()
      }
    ], 'Analyst', context)

    // Parse numbered steps from response
    const steps = response.content
      .split('\n')
      .filter(line => /^\d+\./.test(line.trim()))
      .map(line => line.replace(/^\d+\.\s*/, '').trim())
      .filter(step => step.length > 0)

    return steps
  }

  async classifyThreat(content: string): Promise<{
    classification: string
    confidence: number
    reasoning: string
  }> {
    const classificationPrompt = `Please classify this content as one of the following threat types:
- benign
- suspicious
- malicious
- phishing
- malware

Provide your response in JSON format with:
- classification: the threat type
- confidence: confidence score (0-1)
- reasoning: brief explanation

Content to classify: ${content}`

    const response = await this.chat([
      {
        id: 'classification-request',
        role: 'user',
        persona: 'Analyst',
        content: classificationPrompt,
        citations: [],
        createdAt: new Date()
      }
    ], 'Analyst')

    try {
      const result = JSON.parse(response.content)
      return {
        classification: result.classification || 'benign',
        confidence: result.confidence || 0.5,
        reasoning: result.reasoning || 'Unable to determine'
      }
    } catch (error) {
      return {
        classification: 'benign',
        confidence: 0.5,
        reasoning: 'Classification failed'
      }
    }
  }
}

// Factory function to create LLM service
export function createLLMService(config: LLMConfig): LLMService {
  return new LLMService(config)
}

// Default LLM service instance
export const llmService = createLLMService({
  provider: (process.env.LLM_PROVIDER as any) || 'openai',
  apiKey: process.env.LLM_API_KEY,
  model: process.env.LLM_MODEL,
  baseURL: process.env.LLM_BASE_URL
})