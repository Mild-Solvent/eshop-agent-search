import { authenticateRequest, encryptCredential } from '../../../utils/auth'
import { prisma } from '../../../utils/prisma'
import { getScraper } from '../../../utils/scraper'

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

    const { eshop, username, password } = await readBody(event)

    if (!eshop || !username || !password) {
      throw createError({
        statusCode: 400,
        statusMessage: 'E-shop, username and password are required'
      })
    }

    // Encrypt the password
    const encryptedPassword = await encryptCredential(password)

    // Test login with the scraper
    const scraper = getScraper()
    let loginStatus = 'pending'
    let lastLogin: Date | null = null

    try {
      const loginSuccess = await scraper.loginToEshop(eshop, username, password)
      loginStatus = loginSuccess ? 'success' : 'failed'
      if (loginSuccess) {
        lastLogin = new Date()
      }
    } catch (error) {
      console.error('Login test failed:', error)
      loginStatus = 'failed'
    }

    // Save or update credentials
    const agent = await prisma.agentCredential.upsert({
      where: {
        userId_eshop: {
          userId: user.userId,
          eshop
        }
      },
      update: {
        username,
        password: encryptedPassword,
        loginStatus,
        lastLogin,
        isActive: true
      },
      create: {
        userId: user.userId,
        eshop,
        username,
        password: encryptedPassword,
        loginStatus,
        lastLogin,
        isActive: true
      }
    })

    // Return agent without password
    return {
      id: agent.id,
      userId: agent.userId,
      eshop: agent.eshop,
      username: agent.username,
      isActive: agent.isActive,
      lastLogin: agent.lastLogin?.toISOString(),
      loginStatus: agent.loginStatus
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }
    
    console.error('Agent credential save error:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to save agent credentials'
    })
  }
})
