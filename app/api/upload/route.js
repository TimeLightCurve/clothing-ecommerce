// app/api/upload/route.js

import fs from 'fs'
import { NextResponse } from 'next/server'
import path from 'path'

export const runtime = 'nodejs'

export async function POST(req) {
  try {
    const formData = await req.formData()
    const file = formData.get('file')

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
    }

    // Validate file type (e.g., only images)
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: 'Invalid file type' }, { status: 400 })
    }

    // Generate a unique filename
    const timestamp = Date.now()
    const fileExtension = path.extname(file.name)
    const fileName = `${timestamp}-${file.name}`

    // Convert file data to Buffer
    const fileData = await file.arrayBuffer()
    const buffer = Buffer.from(fileData)

    // Define the upload directory
    const uploadDir = path.join(process.cwd(), 'public/uploads')

    // Ensure the upload directory exists
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true })
    }

    // Save the file to the server
    const filePath = path.join(uploadDir, fileName)
    fs.writeFileSync(filePath, buffer)

    // Return the relative file path to the client
    const relativeFilePath = `/uploads/${fileName}`
    return NextResponse.json({ filePath: relativeFilePath })
  } catch (error) {
    console.error('File upload error:', error)
    return NextResponse.json({ error: 'File upload failed' }, { status: 500 })
  }
}
