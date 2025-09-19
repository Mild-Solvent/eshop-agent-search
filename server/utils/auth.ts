import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

export interface JWTPayload {
  userId: string
  username: string
  iat?: number
  exp?: number
}

export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 12
  return await bcrypt.hash(password, saltRounds)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash)
}

export function generateToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): string {
  const config = useRuntimeConfig()
  return jwt.sign(payload, config.jwtSecret, { 
    expiresIn: '7d',
    issuer: 'eshop-agent-search',
    audience: 'eshop-users'
  })
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    const config = useRuntimeConfig()
    return jwt.verify(token, config.jwtSecret, {
      issuer: 'eshop-agent-search',
      audience: 'eshop-users'
    }) as JWTPayload
  } catch (error) {
    return null
  }
}

export function extractTokenFromHeader(authHeader?: string): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null
  }
  return authHeader.substring(7)
}

export async function encryptCredential(credential: string): Promise<string> {
  // Simple encryption for e-shop credentials (in production, use proper encryption)
  return await hashPassword(credential)
}

export async function authenticateRequest(event: any): Promise<JWTPayload | null> {
  const authHeader = getHeader(event, 'authorization')
  const token = extractTokenFromHeader(authHeader)
  
  if (!token) {
    return null
  }
  
  return verifyToken(token)
}
