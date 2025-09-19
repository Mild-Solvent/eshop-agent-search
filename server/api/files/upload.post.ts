import { authenticateRequest } from '../../../utils/auth'
import { prisma } from '../../../utils/prisma'
import formidable from 'formidable'
import { promises as fs } from 'fs'
import path from 'path'

export default defineEventHandler(async (event) => {
  try {
    // Authenticate request
    const user = await authenticateRequest(event)
    if (!user) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Authentication required'
      })
    }

    const config = useRuntimeConfig()
    const uploadDir = process.env.UPLOAD_DIR || './uploads'
    const maxFileSize = parseInt(process.env.MAX_FILE_SIZE || '10485760') // 10MB default

    // Ensure upload directory exists
    await fs.mkdir(uploadDir, { recursive: true })

    // Parse form data
    const form = formidable({
      uploadDir,
      keepExtensions: true,
      maxFileSize,
      multiples: true
    })

    const [fields, files] = await form.parse(event.node.req)
    const uploadedFiles = Array.isArray(files.files) ? files.files : files.files ? [files.files] : []

    if (uploadedFiles.length === 0) {
      throw createError({
        statusCode: 400,
        statusMessage: 'No files uploaded'
      })
    }

    const savedFiles = []

    for (const file of uploadedFiles) {
      if (!file.originalFilename || !file.filepath) continue

      // Generate unique filename
      const timestamp = Date.now()
      const extension = path.extname(file.originalFilename)
      const uniqueFilename = `${timestamp}-${Math.random().toString(36).substring(2)}${extension}`
      const finalPath = path.join(uploadDir, uniqueFilename)

      // Move file to final location
      await fs.rename(file.filepath, finalPath)

      // Save file metadata to database
      const savedFile = await prisma.uploadedFile.create({
        data: {
          filename: uniqueFilename,
          originalName: file.originalFilename,
          mimeType: file.mimetype || 'application/octet-stream',
          size: file.size || 0,
          path: finalPath
        }
      })

      savedFiles.push(savedFile)
    }

    return savedFiles
  } catch (error: any) {
    console.error('File upload error:', error)
    
    if (error.statusCode) {
      throw error
    }
    
    throw createError({
      statusCode: 500,
      statusMessage: 'File upload failed'
    })
  }
})
