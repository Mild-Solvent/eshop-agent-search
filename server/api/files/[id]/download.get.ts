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

    // Check if file exists on disk
    try {
      await fs.access(file.path)
    } catch {
      throw createError({
        statusCode: 404,
        statusMessage: 'File not found on disk'
      })
    }

    // Read and return file
    const fileBuffer = await fs.readFile(file.path)
    
    setHeader(event, 'Content-Type', file.mimeType)
    setHeader(event, 'Content-Disposition', `attachment; filename="${file.originalName}"`)
    setHeader(event, 'Content-Length', file.size.toString())
    
    return fileBuffer
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }
    
    console.error('File download error:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to download file'
    })
  }
})
