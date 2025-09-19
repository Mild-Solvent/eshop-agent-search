export default defineEventHandler(async (event) => {
  try {
    // Basic health check
    const health = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: '1.0.0',
      environment: process.env.NODE_ENV || 'development'
    }

    // Check database connection
    try {
      const { prisma } = await import('../utils/prisma')
      await prisma.$queryRaw`SELECT 1`
      health.database = 'connected'
    } catch (error) {
      health.database = 'error'
      health.status = 'degraded'
    }

    return health
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Health check failed'
    })
  }
})
