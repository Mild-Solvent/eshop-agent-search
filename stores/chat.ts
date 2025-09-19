export interface Message {
  id: string
  sessionId: string
  role: 'user' | 'assistant' | 'system'
  content: string
  attachments?: string[]
  createdAt: string
}

export interface ChatSession {
  id: string
  userId: string
  createdAt: string
  updatedAt: string
}

export interface UploadedFile {
  id: string
  filename: string
  originalName: string
  mimeType: string
  size: number
  path: string
  createdAt: string
}

export const useChatStore = defineStore('chat', () => {
  const authStore = useAuthStore()
  
  const currentSession = ref<ChatSession | null>(null)
  const messages = ref<Message[]>([])
  const isLoading = ref(false)
  const isTyping = ref(false)
  
  const createSession = async () => {
    if (!authStore.isAuthenticated) {
      throw new Error('User must be authenticated to create a session')
    }

    try {
      const session = await $fetch<ChatSession>('/api/chat/sessions', {
        method: 'POST',
        headers: authStore.getAuthHeaders()
      })
      
      currentSession.value = session
      messages.value = []
      return session
    } catch (error) {
      console.error('Failed to create chat session:', error)
      throw error
    }
  }

  const loadSession = async (sessionId: string) => {
    if (!authStore.isAuthenticated) {
      throw new Error('User must be authenticated to load a session')
    }

    try {
      const session = await $fetch<ChatSession>(`/api/chat/sessions/${sessionId}`, {
        headers: authStore.getAuthHeaders()
      })
      
      const sessionMessages = await $fetch<Message[]>(`/api/chat/sessions/${sessionId}/messages`, {
        headers: authStore.getAuthHeaders()
      })
      
      currentSession.value = session
      messages.value = sessionMessages
      return session
    } catch (error) {
      console.error('Failed to load chat session:', error)
      throw error
    }
  }

  const sendMessage = async (content: string, attachments?: File[]) => {
    if (!currentSession.value || !authStore.isAuthenticated) {
      throw new Error('No active session or user not authenticated')
    }

    isLoading.value = true
    try {
      // Handle file uploads first if any
      let uploadedFiles: UploadedFile[] = []
      if (attachments && attachments.length > 0) {
        const formData = new FormData()
        attachments.forEach(file => {
          formData.append('files', file)
        })
        
        uploadedFiles = await $fetch<UploadedFile[]>('/api/files/upload', {
          method: 'POST',
          headers: authStore.getAuthHeaders(),
          body: formData
        })
      }

      // Send message with file references
      const message = await $fetch<Message>('/api/chat/messages', {
        method: 'POST',
        headers: authStore.getAuthHeaders(),
        body: {
          sessionId: currentSession.value.id,
          content,
          attachments: uploadedFiles.map(f => f.id)
        }
      })

      messages.value.push(message)
      
      // Start agent processing
      await processWithAgents(content, uploadedFiles)
      
      return message
    } catch (error) {
      console.error('Failed to send message:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const processWithAgents = async (query: string, files: UploadedFile[]) => {
    if (!currentSession.value) return

    isTyping.value = true
    try {
      // Send to agent processing endpoint
      const response = await $fetch<{message: string, results: any[]}>('/api/agents/search', {
        method: 'POST',
        headers: authStore.getAuthHeaders(),
        body: {
          query,
          files: files.map(f => f.id),
          sessionId: currentSession.value.id
        }
      })

      // Add agent response as assistant message
      const assistantMessage: Message = {
        id: `temp-${Date.now()}`,
        sessionId: currentSession.value.id,
        role: 'assistant',
        content: response.message,
        createdAt: new Date().toISOString()
      }

      messages.value.push(assistantMessage)
    } catch (error) {
      console.error('Agent processing failed:', error)
      
      // Add error message
      const errorMessage: Message = {
        id: `error-${Date.now()}`,
        sessionId: currentSession.value.id,
        role: 'assistant',
        content: 'Sorry, I encountered an error while processing your request. Please try again.',
        createdAt: new Date().toISOString()
      }
      
      messages.value.push(errorMessage)
    } finally {
      isTyping.value = false
    }
  }

  const clearSession = () => {
    currentSession.value = null
    messages.value = []
  }

  return {
    currentSession: readonly(currentSession),
    messages: readonly(messages),
    isLoading: readonly(isLoading),
    isTyping: readonly(isTyping),
    createSession,
    loadSession,
    sendMessage,
    clearSession
  }
})
