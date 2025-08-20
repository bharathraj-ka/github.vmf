import { NextRequest, NextResponse } from 'next/server'
import { llmService } from '@/lib/llm'
import { getAuth } from 'firebase-admin/auth'
import { initializeApp, getApps, cert } from 'firebase-admin/app'
import type { ChatMessage } from '@/types'

// Initialize Firebase Admin if not already initialized
if (!getApps().length) {
  initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  })
}

export async function POST(request: NextRequest) {
  try {
    // Get the authorization header
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Unauthorized - Missing or invalid authorization header' },
        { status: 401 }
      )
    }

    const token = authHeader.split('Bearer ')[1]
    
    // Verify the Firebase token
    let decodedToken
    try {
      decodedToken = await getAuth().verifyIdToken(token)
    } catch (error) {
      return NextResponse.json(
        { error: 'Unauthorized - Invalid token' },
        { status: 401 }
      )
    }

    const userId = decodedToken.uid

    // Parse the request body
    const body = await request.json()
    const { messages, persona = 'Analyst', context } = body

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: 'Messages array is required and cannot be empty' },
        { status: 400 }
      )
    }

    // Validate persona
    if (!['Analyst', 'Coach'].includes(persona)) {
      return NextResponse.json(
        { error: 'Invalid persona. Must be either "Analyst" or "Coach"' },
        { status: 400 }
      )
    }

    // Validate messages format
    for (const message of messages) {
      if (!message.content || typeof message.content !== 'string') {
        return NextResponse.json(
          { error: 'Each message must have a content field of type string' },
          { status: 400 }
        )
      }
    }

    // Convert messages to ChatMessage format
    const chatMessages: ChatMessage[] = messages.map((msg: any, index: number) => ({
      id: msg.id || `msg-${index}`,
      role: msg.role || 'user',
      persona: persona as 'Analyst' | 'Coach',
      content: msg.content,
      citations: msg.citations || [],
      createdAt: msg.createdAt ? new Date(msg.createdAt) : new Date()
    }))

    // Get response from LLM service
    const response = await llmService.chat(chatMessages, persona as 'Analyst' | 'Coach', context)

    return NextResponse.json({
      success: true,
      data: {
        content: response.content,
        citations: response.citations,
        usage: response.usage
      }
    })

  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json(
      { 
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  )
}