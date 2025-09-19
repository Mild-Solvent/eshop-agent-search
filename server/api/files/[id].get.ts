import { authenticateRequest } from '../../../utils/auth'
import { prisma } from '../../../utils/prisma'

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

    return file
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }
    
    console.error('File access error:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to access file'
    })
  }
})
