import { authenticateRequest } from '../../../utils/auth'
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

    const { query, files, sessionId } = await readBody(event)

    if (!query) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Search query is required'
      })
    }

    // Get user's active agents
    const agents = await prisma.agentCredential.findMany({
      where: {
        userId: user.userId,
        isActive: true,
        loginStatus: 'success'
      }
    })

    if (agents.length === 0) {
      return {
        message: 'No active agents configured. Please set up agent credentials first.',
        results: []
      }
    }

    const scraper = getScraper()
    const searchResults = []
    const errors = []

    // Search across all active agents
    for (const agent of agents) {
      try {
        const products = await scraper.searchProducts(agent.eshop, query)
        
        if (products.length > 0) {
          searchResults.push({
            eshop: agent.eshop,
            products: products.slice(0, 5), // Limit to 5 results per e-shop
            searchedAt: new Date().toISOString()
          })
        }
      } catch (error) {
        console.error(`Search failed for ${agent.eshop}:`, error)
        errors.push({
          eshop: agent.eshop,
          error: 'Search failed'
        })
        
        // Update agent status to failed if login issues
        await prisma.agentCredential.update({
          where: { id: agent.id },
          data: { loginStatus: 'failed' }
        })
      }
    }

    // Format response message
    let message = ''
    if (searchResults.length > 0) {
      const totalProducts = searchResults.reduce((sum, result) => sum + result.products.length, 0)
      message = `Found ${totalProducts} products across ${searchResults.length} e-shops for "${query}":\\n\\n`
      
      for (const result of searchResults) {
        message += `**${result.eshop}** (${result.products.length} products):\\n`
        for (const product of result.products) {
          const price = product.price ? ` - ${product.price}` : ''
          const link = product.link ? ` [View](${product.link.startsWith('http') ? product.link : `https://${result.eshop}${product.link}`})` : ''
          message += `• ${product.title}${price}${link}\\n`
        }
        message += '\\n'
      }
    } else {
      message = `No products found for "${query}" across ${agents.length} configured e-shops.`
      if (errors.length > 0) {
        message += ` Some searches failed - please check your agent credentials.`
      }
    }

    // Save assistant response to chat if sessionId provided
    if (sessionId) {
      try {
        await prisma.message.create({
          data: {
            sessionId,
            role: 'assistant',
            content: message,
            attachments: searchResults.length > 0 ? JSON.stringify(searchResults) : null
          }
        })
      } catch (error) {
        console.error('Failed to save assistant message:', error)
      }
    }

    return {
      message,
      results: searchResults,
      errors
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }
    
    console.error('Agent search error:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Agent search failed'
    })
  }
})
