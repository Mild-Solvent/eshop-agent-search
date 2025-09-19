<template>
  <UModal v-model="isOpen" :ui="{ width: 'sm:max-w-2xl' }">
    <UCard>
      <template #header>
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-semibold">Agent Management</h3>
          <UButton variant="ghost" size="sm" @click="isOpen = false">
            <Icon name="heroicons:x-mark" class="w-5 h-5" />
          </UButton>
        </div>
      </template>

      <div class="space-y-6">
        <!-- Add new agent section -->
        <div class="border border-gray-200 rounded-lg p-4">
          <h4 class="font-medium mb-4">Add New Agent</h4>
          
          <UForm :state="newAgentForm" @submit="handleAddAgent" class="space-y-4">
            <div>
              <ULabel>E-shop</ULabel>
              <USelect
                v-model="newAgentForm.eshop"
                :options="availableEshopOptions"
                placeholder="Select an e-shop"
                :disabled="agentStore.isLoading"
              />
            </div>

            <div>
              <ULabel>Username/Email</ULabel>
              <UInput
                v-model="newAgentForm.username"
                placeholder="Your login username or email"
                :disabled="agentStore.isLoading"
              />
            </div>

            <div>
              <ULabel>Password</ULabel>
              <UInput
                v-model="newAgentForm.password"
                type="password"
                placeholder="Your login password"
                :disabled="agentStore.isLoading"
              />
            </div>

            <div class="text-sm text-gray-600 bg-blue-50 p-3 rounded">
              <Icon name="heroicons:information-circle" class="w-4 h-4 inline mr-2" />
              Your credentials are encrypted and used only for automated searches on your behalf.
            </div>

            <UAlert v-if="error" color="red" variant="soft" :description="error" />

            <div class="flex justify-end">
              <UButton 
                type="submit" 
                :disabled="!canAddAgent" 
                :loading="agentStore.isLoading"
              >
                Add Agent
              </UButton>
            </div>
          </UForm>
        </div>

        <!-- Existing agents -->
        <div>
          <h4 class="font-medium mb-4">Configured Agents</h4>
          
          <div v-if="agentStore.agents.length === 0" class="text-center py-8 text-gray-500">
            <Icon name="heroicons:robot" class="w-12 h-12 mx-auto mb-3 text-gray-400" />
            <p>No agents configured yet</p>
            <p class="text-sm">Add your first agent above to start searching e-shops</p>
          </div>
          
          <div v-else class="space-y-3">
            <div
              v-for="agent in agentStore.agents"
              :key="agent.id"
              class="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
            >
              <div class="flex items-center space-x-4">
                <div class="flex-shrink-0">
                  <Icon name="heroicons:globe-alt" class="w-6 h-6 text-gray-500" />
                </div>
                
                <div>
                  <div class="font-medium">{{ agent.eshop }}</div>
                  <div class="text-sm text-gray-600">{{ agent.username }}</div>
                  <div v-if="agent.lastLogin" class="text-xs text-gray-500">
                    Last login: {{ formatDate(agent.lastLogin) }}
                  </div>
                </div>
              </div>
              
              <div class="flex items-center space-x-3">
                <!-- Status badge -->
                <span 
                  :class="[
                    'px-2 py-1 text-xs rounded-full font-medium',
                    getStatusClass(agent.loginStatus)
                  ]"
                >
                  {{ agent.loginStatus }}
                </span>
                
                <!-- Actions -->
                <div class="flex space-x-1">
                  <UButton
                    v-if="agent.loginStatus === 'failed'"
                    @click="retryAgent(agent.eshop)"
                    size="xs"
                    variant="ghost"
                    :loading="retryingAgents.has(agent.eshop)"
                  >
                    <Icon name="heroicons:arrow-path" class="w-4 h-4" />
                  </UButton>
                  
                  <UButton
                    @click="removeAgent(agent)"
                    size="xs"
                    variant="ghost"
                    color="red"
                    :loading="removingAgents.has(agent.eshop)"
                  >
                    <Icon name="heroicons:trash" class="w-4 h-4" />
                  </UButton>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Bulk actions -->
        <div v-if="agentStore.agents.length > 0" class="border-t pt-4">
          <div class="flex justify-between items-center">
            <div class="text-sm text-gray-600">
              {{ agentStore.activeAgents.length }} of {{ agentStore.agents.length }} agents active
            </div>
            
            <UButton
              @click="refreshAllAgents"
              variant="outline"
              size="sm"
              :loading="agentStore.isLoading"
            >
              <Icon name="heroicons:arrow-path" class="w-4 h-4 mr-2" />
              Refresh All
            </UButton>
          </div>
        </div>
      </div>
    </UCard>
  </UModal>
</template>

<script setup lang="ts">
interface Props {
  modelValue: boolean
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const agentStore = useAgentStore()

const isOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const newAgentForm = reactive({
  eshop: '',
  username: '',
  password: ''
})

const error = ref('')
const retryingAgents = ref(new Set<string>())
const removingAgents = ref(new Set<string>())

const availableEshopOptions = computed(() => {
  return agentStore.availableEshops.map(eshop => ({
    label: eshop,
    value: eshop
  }))
})

const canAddAgent = computed(() => {
  return newAgentForm.eshop && newAgentForm.username && newAgentForm.password
})

const resetForm = () => {
  newAgentForm.eshop = ''
  newAgentForm.username = ''
  newAgentForm.password = ''
  error.value = ''
}

const handleAddAgent = async () => {
  error.value = ''
  
  try {
    await agentStore.saveAgentCredentials(
      newAgentForm.eshop,
      newAgentForm.username,
      newAgentForm.password
    )
    
    resetForm()
  } catch (err: any) {
    error.value = err.message || 'Failed to add agent'
  }
}

const retryAgent = async (eshop: string) => {
  retryingAgents.value.add(eshop)
  try {
    await agentStore.retryAgentLogin(eshop)
  } catch (error) {
    console.error('Failed to retry agent:', error)
  } finally {
    retryingAgents.value.delete(eshop)
  }
}

const removeAgent = async (agent: any) => {
  if (!confirm(`Are you sure you want to remove the agent for ${agent.eshop}?`)) {
    return
  }
  
  removingAgents.value.add(agent.eshop)
  try {
    await agentStore.removeAgent(agent.eshop)
  } catch (error) {
    console.error('Failed to remove agent:', error)
  } finally {
    removingAgents.value.delete(agent.eshop)
  }
}

const refreshAllAgents = async () => {
  try {
    await agentStore.refreshAgentStatus()
  } catch (error) {
    console.error('Failed to refresh agents:', error)
  }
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

// Load agents when modal opens
watch(isOpen, (newValue) => {
  if (newValue && agentStore.agents.length === 0) {
    agentStore.loadAgents()
  }
  if (!newValue) {
    resetForm()
  }
})
</script>
