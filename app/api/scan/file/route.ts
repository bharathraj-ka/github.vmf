import { NextRequest, NextResponse } from 'next/server'
import { scanService } from '@/lib/scan'
import { auth } from '@/lib/firebase'
import { getAuth } from 'firebase-admin/auth'
import { initializeApp, getApps, cert } from 'firebase-admin/app'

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

    // Parse the form data
    const formData = await request.formData()
    const file = formData.get('file') as File
    
    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      )
    }

    // Validate file size
    const maxSize = parseInt(process.env.MAX_UPLOAD_MB || '25') * 1024 * 1024
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: `File size exceeds maximum allowed size of ${process.env.MAX_UPLOAD_MB || '25'}MB` },
        { status: 400 }
      )
    }

    // Validate file type
    const allowedTypes = process.env.ALLOWLIST_FILE_TYPES?.split(',') || ['pdf', 'docx', 'txt', 'log', 'csv', 'json', 'zip']
    const fileExtension = file.name.split('.').pop()?.toLowerCase()
    
    if (!allowedTypes.includes(fileExtension || '')) {
      return NextResponse.json(
        { error: `File type ${fileExtension} is not allowed. Allowed types: ${allowedTypes.join(', ')}` },
        { status: 400 }
      )
    }

    // Get scan settings from form data
    const settings = {
      includeScreenshots: formData.get('includeScreenshots') === 'true',
      includeNetwork: formData.get('includeNetwork') === 'true',
      customRules: formData.get('customRules')?.toString().split(',').filter(Boolean) || [],
      integrations: formData.get('integrations')?.toString().split(',').filter(Boolean) || []
    }

    // Perform the scan
    const result = await scanService.scanFile(file, userId, settings)

    return NextResponse.json({
      success: true,
      data: {
        task: result.task,
        findings: result.findings,
        artifacts: result.artifacts
      }
    })

  } catch (error) {
    console.error('File scan error:', error)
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