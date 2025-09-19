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

    // Create new chat session
    const session = await prisma.chatSession.create({
      data: {
        userId: user.userId
      }
    })

    return session
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }
    
    console.error('Session creation error:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to create session'
    })
  }
})
