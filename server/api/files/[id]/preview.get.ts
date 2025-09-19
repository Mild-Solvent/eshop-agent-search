import { authenticateRequest } from '../../../utils/auth'
import { prisma } from '../../../utils/prisma'
import { promises as fs } from 'fs'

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

    const fileId = getRouterParam(event, 'id')
    if (!fileId) {
      throw createError({
        statusCode: 400,
        statusMessage: 'File ID required'
      })
    }

    // Get file metadata
    const file = await prisma.uploadedFile.findUnique({
      where: { id: fileId }
    })

    if (!file) {
      throw createError({
        statusCode: 404,
        statusMessage: 'File not found'
      })
    }

    // Only allow image previews
    if (!file.mimeType.startsWith('image/')) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Preview only available for images'
      })
    }

    // Check if file exists on disk
    try {
      await fs.access(file.path)
    } catch {
      throw createError({
        statusCode: 404,
        statusMessage: 'File not found on disk'
      })
    }

    // Read and return image
    const fileBuffer = await fs.readFile(file.path)
    
    setHeader(event, 'Content-Type', file.mimeType)
    setHeader(event, 'Cache-Control', 'public, max-age=3600') // Cache for 1 hour
    
    return fileBuffer
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }
    
    console.error('File preview error:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to generate preview'
    })
  }
})
