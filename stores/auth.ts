export interface User {
  id: string
  username: string
  createdAt: string
}

export interface AuthResponse {
  success: boolean
  user: User
  token: string
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(null)
  const isAuthenticated = computed(() => !!user.value && !!token.value)
  const isLoading = ref(false)

  // Initialize from localStorage on client side
  const initAuth = () => {
    if (process.client) {
      const storedToken = localStorage.getItem('auth-token')
      const storedUser = localStorage.getItem('auth-user')
      
      if (storedToken && storedUser) {
        token.value = storedToken
        try {
          user.value = JSON.parse(storedUser)
        } catch (e) {
          // Clear invalid data
          localStorage.removeItem('auth-token')
          localStorage.removeItem('auth-user')
        }
      }
    }
  }

  const setAuth = (authData: AuthResponse) => {
    user.value = authData.user
    token.value = authData.token
    
    if (process.client) {
      localStorage.setItem('auth-token', authData.token)
      localStorage.setItem('auth-user', JSON.stringify(authData.user))
    }
  }

  const clearAuth = () => {
    user.value = null
    token.value = null
    
    if (process.client) {
      localStorage.removeItem('auth-token')
      localStorage.removeItem('auth-user')
    }
  }

  const login = async (username: string, password: string) => {
    isLoading.value = true
    try {
      const { data } = await $fetch<AuthResponse>('/api/auth/login', {
        method: 'POST',
        body: { username, password }
      })
      
      setAuth(data)
      return { success: true }
    } catch (error: any) {
      return { 
        success: false, 
        error: error.data?.message || 'Login failed' 
      }
    } finally {
      isLoading.value = false
    }
  }

  const register = async (username: string, password: string) => {
    isLoading.value = true
    try {
      const data = await $fetch<AuthResponse>('/api/auth/register', {
        method: 'POST',
        body: { username, password }
      })
      
      setAuth(data)
      return { success: true }
    } catch (error: any) {
      return { 
        success: false, 
        error: error.data?.message || 'Registration failed' 
      }
    } finally {
      isLoading.value = false
    }
  }

  const logout = () => {
    clearAuth()
    navigateTo('/login')
  }

  const getAuthHeaders = () => {
    return token.value ? { Authorization: `Bearer ${token.value}` } : {}
  }

  return {
    user: readonly(user),
    token: readonly(token),
    isAuthenticated,
    isLoading: readonly(isLoading),
    initAuth,
    login,
    register,
    logout,
    getAuthHeaders
  }
})
