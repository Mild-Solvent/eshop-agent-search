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

    // Get user's agents
    const agents = await prisma.agentCredential.findMany({
      where: {
        userId: user.userId
      },
      select: {
        id: true,
        userId: true,
        eshop: true,
        username: true,
        isActive: true,
        lastLogin: true,
        loginStatus: true
      },
      orderBy: {
        eshop: 'asc'
      }
    })

    // Format response
    return agents.map(agent => ({
      ...agent,
      lastLogin: agent.lastLogin?.toISOString()
    }))
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }
    
    console.error('Agent list error:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to load agents'
    })
  }
})
