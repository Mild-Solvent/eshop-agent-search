<template>
  <div class="agent-status-indicator">
    <UButton
      variant="ghost"
      size="sm"
      @click="toggleExpanded"
      :color="hasAnyAgents ? 'green' : 'gray'"
    >
      <Icon name="heroicons:cog-6-tooth" class="w-4 h-4 mr-2" />
      Agents
      <span 
        :class="[
          'ml-2 px-2 py-0.5 text-xs rounded-full',
          hasActiveAgents ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
        ]"
      >
        {{ activeAgentCount }}/{{ totalAgentCount }}
      </span>
      <Icon 
        name="heroicons:chevron-down" 
        :class="['w-4 h-4 ml-2 transition-transform', { 'rotate-180': expanded }]" 
      />
    </UButton>

    <!-- Agent status dropdown -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="transform scale-95 opacity-0"
      enter-to-class="transform scale-100 opacity-100"
      leave-active-class="transition duration-75 ease-in"
      leave-from-class="transform scale-100 opacity-100"
      leave-to-class="transform scale-95 opacity-0"
    >
      <div
        v-if="expanded"
        class="absolute top-full right-0 mt-2 w-96 bg-white rounded-lg shadow-lg border border-gray-200 p-4 z-50"
      >
        <div class="flex items-center justify-between mb-4">
          <h3 class="font-medium text-gray-900">Agent Status</h3>
          <UButton
            @click="toggleAgentManager"
            size="xs"
            variant="outline"
          >
            <Icon name="heroicons:cog-6-tooth" class="w-3 h-3 mr-1" />
            Manage
          </UButton>
        </div>

        <!-- Agent list -->
        <div class="space-y-2 max-h-64 overflow-y-auto">
          <div
            v-for="agent in agentStore.agents"
            :key="agent.eshop"
            class="flex items-center justify-between p-2 bg-gray-50 rounded"
          >
            <div class="flex items-center space-x-3">
              <Icon name="heroicons:globe-alt" class="w-4 h-4 text-gray-500" />
              <div>
                <div class="text-sm font-medium">{{ agent.eshop }}</div>
                <div v-if="agent.lastLogin" class="text-xs text-gray-500">
                  Last login: {{ formatDate(agent.lastLogin) }}
                </div>
              </div>
            </div>
            
            <div class="flex items-center space-x-2">
              <span 
                :class="[
                  'px-2 py-1 text-xs rounded-full font-medium',
                  getStatusClass(agent.loginStatus)
                ]"
              >
                {{ agent.loginStatus }}
              </span>
              
              <UButton
                v-if="agent.loginStatus === 'failed'"
                @click="retryAgent(agent.eshop)"
                size="xs"
                variant="ghost"
              >
                <Icon name="heroicons:arrow-path" class="w-3 h-3" />
              </UButton>
            </div>
          </div>
          
          <div v-if="agentStore.agents.length === 0" class="text-center py-4 text-gray-500">
            No agents configured. Click "Manage" to add agent credentials.
          </div>
        </div>
        
        <!-- Quick actions -->
        <div class="mt-4 pt-4 border-t border-gray-200 flex space-x-2">
          <UButton
            @click="refreshAgents"
            size="xs"
            variant="outline"
            :loading="agentStore.isLoading"
            block
          >
            <Icon name="heroicons:arrow-path" class="w-3 h-3 mr-1" />
            Refresh Status
          </UButton>
        </div>
      </div>
    </Transition>
    
    <!-- Agent Manager Modal -->
    <AgentManagerModal v-model="showAgentManager" />

    <!-- Click outside overlay -->
    <div
      v-if="expanded"
      class="fixed inset-0 z-40"
      @click="expanded = false"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const agentStore = useAgentStore()

const expanded = ref(false)
const showAgentManager = ref(false)

const hasAnyAgents = computed(() => agentStore.agents.length > 0)
const hasActiveAgents = computed(() => agentStore.agents.some(a => a.loginStatus === 'success'))
const activeAgentCount = computed(() => agentStore.agents.filter(a => a.loginStatus === 'success').length)
const totalAgentCount = computed(() => agentStore.agents.length)

const toggleExpanded = () => {
  expanded.value = !expanded.value
}

const toggleAgentManager = () => {
  showAgentManager.value = true
  expanded.value = false
}

const getStatusClass = (status: string) => {
  switch (status) {
    case 'success':
      return 'bg-green-100 text-green-800'
    case 'failed':
      return 'bg-red-100 text-red-800'
    case 'pending':
      return 'bg-yellow-100 text-yellow-800'
    default:
      return 'bg-gray-100 text-gray-600'
  }
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / (1000 * 60))
  
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`
  return date.toLocaleDateString()
}

const retryAgent = async (eshop: string) => {
  try {
    await agentStore.retryAgentLogin(eshop)
  } catch (error) {
    console.error('Failed to retry agent login:', error)
  }
}

const refreshAgents = async () => {
  try {
    await agentStore.refreshAgentStatus()
  } catch (error) {
    console.error('Failed to refresh agent status:', error)
  }
}

// Load agents on mount
onMounted(() => {
  if (agentStore.agents.length === 0) {
    agentStore.loadAgents()
  }
})
</script>
