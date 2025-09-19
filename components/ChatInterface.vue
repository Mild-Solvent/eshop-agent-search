<template>
  <div class="flex flex-col h-full max-w-4xl mx-auto">
    <!-- Chat header -->
    <div class="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
      <div>
        <h2 class="text-xl font-semibold text-gray-900">E-shop Agent Search</h2>
        <p class="text-sm text-gray-500">Search across multiple e-commerce sites</p>
      </div>
      <div class="flex items-center space-x-4">
        <AgentStatusIndicator />
        <UButton
          v-if="chatStore.currentSession"
          @click="startNewSession"
          variant="outline"
          size="sm"
        >
          <Icon name="heroicons:plus" class="w-4 h-4 mr-2" />
          New Chat
        </UButton>
      </div>
    </div>

    <!-- Messages container -->
    <div 
      ref="messagesContainer"
      class="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50"
    >
      <!-- Welcome message when no messages -->
      <div v-if="chatStore.messages.length === 0" class="text-center py-12">
        <Icon name="heroicons:chat-bubble-left-right" class="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 class="text-lg font-medium text-gray-900 mb-2">Welcome to E-shop Agent Search</h3>
        <p class="text-gray-600 mb-6 max-w-md mx-auto">
          I can help you search for products across multiple e-commerce sites. Upload images, 
          ask questions, and I'll find what you're looking for.
        </p>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto text-sm">
          <div class="bg-white p-4 rounded-lg shadow-sm">
            <Icon name="heroicons:magnifying-glass" class="w-6 h-6 text-blue-500 mb-2" />
            <p><strong>Search products</strong><br/>Find items across all supported e-shops</p>
          </div>
          <div class="bg-white p-4 rounded-lg shadow-sm">
            <Icon name="heroicons:photo" class="w-6 h-6 text-green-500 mb-2" />
            <p><strong>Upload images</strong><br/>Search by uploading product images</p>
          </div>
          <div class="bg-white p-4 rounded-lg shadow-sm">
            <Icon name="heroicons:currency-dollar" class="w-6 h-6 text-purple-500 mb-2" />
            <p><strong>Compare prices</strong><br/>Get pricing from multiple sources</p>
          </div>
          <div class="bg-white p-4 rounded-lg shadow-sm">
            <Icon name="heroicons:star" class="w-6 h-6 text-yellow-500 mb-2" />
            <p><strong>Product details</strong><br/>Get detailed product information</p>
          </div>
        </div>
      </div>

      <!-- Messages -->
      <div v-for="message in chatStore.messages" :key="message.id" class="flex">
        <div 
          :class="[
            'message p-4 rounded-lg shadow-sm max-w-3xl',
            message.role === 'user' ? 'bg-blue-500 text-white ml-auto' : 'bg-white text-gray-900'
          ]"
        >
          <!-- Message content -->
          <div v-html="formatMessage(message.content)" class="mb-2"></div>
          
          <!-- File attachments -->
          <div v-if="message.attachments && message.attachments.length > 0" class="mt-3">
            <div class="grid grid-cols-2 md:grid-cols-3 gap-2">
              <FilePreview 
                v-for="fileId in message.attachments" 
                :key="fileId" 
                :file-id="fileId"
                class="w-full h-24 object-cover rounded"
              />
            </div>
          </div>
          
          <!-- Timestamp -->
          <div 
            :class="[
              'text-xs mt-2',
              message.role === 'user' ? 'text-blue-100' : 'text-gray-500'
            ]"
          >
            {{ formatTimestamp(message.createdAt) }}
          </div>
        </div>
      </div>

      <!-- Typing indicator -->
      <div v-if="chatStore.isTyping" class="flex">
        <div class="bg-white text-gray-900 p-4 rounded-lg shadow-sm max-w-xs">
          <div class="flex space-x-1">
            <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
            <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.1s"></div>
            <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
          </div>
          <div class="text-xs text-gray-500 mt-1">Agent is searching...</div>
        </div>
      </div>
    </div>

    <!-- Input area -->
    <div class="p-4 border-t border-gray-200 bg-white">
      <div class="flex items-end space-x-3">
        <!-- File upload button -->
        <label class="cursor-pointer">
          <input
            ref="fileInput"
            type="file"
            multiple
            accept="image/*,application/pdf,.doc,.docx"
            @change="handleFileUpload"
            class="hidden"
          />
          <UButton
            variant="outline"
            size="sm"
            :disabled="chatStore.isLoading"
          >
            <Icon name="heroicons:paper-clip" class="w-4 h-4" />
          </UButton>
        </label>

        <!-- Message input -->
        <div class="flex-1">
          <UTextarea
            v-model="messageInput"
            placeholder="Ask about products, upload images, or describe what you're looking for..."
            :rows="messageInput.split('\n').length || 1"
            :maxrows="5"
            :disabled="chatStore.isLoading"
            @keydown.enter.prevent="handleKeyDown"
            class="resize-none"
          />
          
          <!-- Show selected files -->
          <div v-if="selectedFiles.length > 0" class="mt-2 flex flex-wrap gap-2">
            <div
              v-for="(file, index) in selectedFiles"
              :key="index"
              class="flex items-center space-x-2 bg-gray-100 rounded-lg px-3 py-2 text-sm"
            >
              <Icon name="heroicons:document" class="w-4 h-4 text-gray-500" />
              <span class="truncate max-w-32">{{ file.name }}</span>
              <button
                @click="removeFile(index)"
                class="text-gray-400 hover:text-red-500"
              >
                <Icon name="heroicons:x-mark" class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <!-- Send button -->
        <UButton
          @click="sendMessage"
          :disabled="!messageInput.trim() || chatStore.isLoading"
          :loading="chatStore.isLoading"
        >
          <Icon name="heroicons:paper-airplane" class="w-4 h-4" />
        </UButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const chatStore = useChatStore()
const authStore = useAuthStore()

const messagesContainer = ref<HTMLElement>()
const fileInput = ref<HTMLInputElement>()
const messageInput = ref('')
const selectedFiles = ref<File[]>([])

const handleFileUpload = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files) {
    selectedFiles.value = [...selectedFiles.value, ...Array.from(target.files)]
  }
}

const removeFile = (index: number) => {
  selectedFiles.value.splice(index, 1)
}

const sendMessage = async () => {
  if (!messageInput.value.trim()) return

  const content = messageInput.value.trim()
  const files = selectedFiles.value

  // Clear input
  messageInput.value = ''
  selectedFiles.value = []
  if (fileInput.value) fileInput.value.value = ''

  try {
    // Create session if none exists
    if (!chatStore.currentSession && authStore.isAuthenticated) {
      await chatStore.createSession()
    }

    await chatStore.sendMessage(content, files)
    
    // Scroll to bottom
    nextTick(() => {
      scrollToBottom()
    })
  } catch (error) {
    console.error('Failed to send message:', error)
    // Show error toast or notification
  }
}

const handleKeyDown = (event: KeyboardEvent) => {
  if (event.shiftKey) {
    // Allow new line with Shift+Enter
    return
  }
  sendMessage()
}

const startNewSession = async () => {
  try {
    await chatStore.createSession()
  } catch (error) {
    console.error('Failed to create new session:', error)
  }
}

const formatMessage = (content: string) => {
  // Basic markdown-like formatting
  return content
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>')
}

const formatTimestamp = (timestamp: string) => {
  const date = new Date(timestamp)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / (1000 * 60))
  
  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`
  return date.toLocaleDateString()
}

const scrollToBottom = () => {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

// Initialize session on mount if user is authenticated
onMounted(async () => {
  if (authStore.isAuthenticated && !chatStore.currentSession) {
    try {
      await chatStore.createSession()
    } catch (error) {
      console.error('Failed to create initial session:', error)
    }
  }
})

// Auto-scroll to bottom when new messages arrive
watch(() => chatStore.messages.length, () => {
  nextTick(() => {
    scrollToBottom()
  })
})
</script>

<style scoped>
.message {
  word-wrap: break-word;
}

.message img {
  max-width: 100%;
  height: auto;
  border-radius: 8px;
  margin: 8px 0;
}
</style>
