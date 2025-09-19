export interface AgentCredential {
  id: string
  userId: string
  eshop: string
  username: string
  isActive: boolean
  lastLogin?: string
  loginStatus: 'pending' | 'success' | 'failed'
}

export const SUPPORTED_ESHOPS = [
  'macma.sk',
  'andapresents.com',
  'stickereurope.com',
  'sticker-europe.com',
  'cottonclassics.com',
  'falk-ross.eu',
  'utteam.com',
  'helma365.eu',
  'anatex.sk',
  'presco.sk',
  'aaapapir.sk'
]

export const useAgentStore = defineStore('agent', () => {
  const authStore = useAuthStore()
  
  const agents = ref<AgentCredential[]>([])
  const isLoading = ref(false)

  const loadAgents = async () => {
    if (!authStore.isAuthenticated) return

    try {
      isLoading.value = true
      const agentList = await $fetch<AgentCredential[]>('/api/agents', {
        headers: authStore.getAuthHeaders()
      })
      agents.value = agentList
    } catch (error) {
      console.error('Failed to load agents:', error)
    } finally {
      isLoading.value = false
    }
  }

  const saveAgentCredentials = async (eshop: string, username: string, password: string) => {
    if (!authStore.isAuthenticated) {
      throw new Error('Authentication required')
    }

    try {
      isLoading.value = true
      const agent = await $fetch<AgentCredential>('/api/agents/credentials', {
        method: 'POST',
        headers: authStore.getAuthHeaders(),
        body: { eshop, username, password }
      })

      // Update or add agent in local state
      const existingIndex = agents.value.findIndex(a => a.eshop === eshop)
      if (existingIndex >= 0) {
        agents.value[existingIndex] = agent
      } else {
        agents.value.push(agent)
      }

      return agent
    } catch (error) {
      console.error('Failed to save agent credentials:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const removeAgent = async (eshop: string) => {
    if (!authStore.isAuthenticated) {
      throw new Error('Authentication required')
    }

    try {
      isLoading.value = true
      await $fetch(`/api/agents/credentials/${encodeURIComponent(eshop)}`, {
        method: 'DELETE',
        headers: authStore.getAuthHeaders()
      })

      // Remove from local state
      agents.value = agents.value.filter(a => a.eshop !== eshop)
    } catch (error) {
      console.error('Failed to remove agent:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const retryAgentLogin = async (eshop: string) => {
    if (!authStore.isAuthenticated) {
      throw new Error('Authentication required')
    }

    try {
      const agent = await $fetch<AgentCredential>(`/api/agents/retry/${encodeURIComponent(eshop)}`, {
        method: 'POST',
        headers: authStore.getAuthHeaders()
      })

      // Update local state
      const existingIndex = agents.value.findIndex(a => a.eshop === eshop)
      if (existingIndex >= 0) {
        agents.value[existingIndex] = agent
      }

      return agent
    } catch (error) {
      console.error('Failed to retry agent login:', error)
      throw error
    }
  }

  const refreshAgentStatus = async () => {
    if (!authStore.isAuthenticated) return

    try {
      isLoading.value = true
      const updatedAgents = await $fetch<AgentCredential[]>('/api/agents/status', {
        method: 'POST',
        headers: authStore.getAuthHeaders()
      })
      agents.value = updatedAgents
    } catch (error) {
      console.error('Failed to refresh agent status:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const getAvailableEshops = computed(() => {
    const configuredEshops = new Set(agents.value.map(a => a.eshop))
    return SUPPORTED_ESHOPS.filter(eshop => !configuredEshops.has(eshop))
  })

  const activeAgents = computed(() => {
    return agents.value.filter(a => a.isActive && a.loginStatus === 'success')
  })

  return {
    agents: readonly(agents),
    isLoading: readonly(isLoading),
    availableEshops: getAvailableEshops,
    activeAgents,
    loadAgents,
    saveAgentCredentials,
    removeAgent,
    retryAgentLogin,
    refreshAgentStatus
  }
})
