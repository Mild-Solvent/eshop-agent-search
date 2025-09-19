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

    const { sessionId, content, attachments } = await readBody(event)

    if (!sessionId || !content) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Session ID and content are required'
      })
    }

    // Verify session belongs to user
    const session = await prisma.chatSession.findFirst({
      where: {
        id: sessionId,
        userId: user.userId
      }
    })

    if (!session) {
      throw createError({
        statusCode: 403,
        statusMessage: 'Access denied to this session'
      })
    }

    // Create message
    const message = await prisma.message.create({
      data: {
        sessionId,
        role: 'user',
        content,
        attachments: attachments ? JSON.stringify(attachments) : null
      }
    })

    return {
      ...message,
      attachments: message.attachments ? JSON.parse(message.attachments) : null
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }
    
    console.error('Message creation error:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to create message'
    })
  }
})
