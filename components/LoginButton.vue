<template>
  <div class="relative">
    <!-- Compact login button when not authenticated -->
    <UButton
      v-if="!authStore.isAuthenticated"
      @click="toggleLogin"
      :color="isExpanded ? 'red' : 'primary'"
      :variant="isExpanded ? 'outline' : 'solid'"
      :loading="authStore.isLoading"
    >
      <Icon name="heroicons:user-circle" class="w-4 h-4 mr-2" />
      {{ isExpanded ? 'Cancel' : 'Login' }}
    </UButton>

    <!-- User info when authenticated -->
    <div v-else class="flex items-center space-x-3">
      <div class="flex items-center space-x-2">
        <Icon name="heroicons:check-circle" class="w-5 h-5 text-green-500" />
        <span class="text-sm font-medium">{{ authStore.user?.username }}</span>
      </div>
      <UButton
        @click="authStore.logout"
        variant="ghost"
        size="sm"
      >
        <Icon name="heroicons:arrow-right-on-rectangle" class="w-4 h-4" />
      </UButton>
    </div>

    <!-- Expanded login form -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="transform scale-95 opacity-0"
      enter-to-class="transform scale-100 opacity-100"
      leave-active-class="transition duration-75 ease-in"
      leave-from-class="transform scale-100 opacity-100"
      leave-to-class="transform scale-95 opacity-0"
    >
      <div
        v-if="isExpanded && !authStore.isAuthenticated"
        class="absolute top-full right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 p-6 z-50"
      >
        <UForm :state="form" @submit="handleSubmit" class="space-y-4">
          <div>
            <ULabel for="username">Username</ULabel>
            <UInput
              id="username"
              v-model="form.username"
              placeholder="Enter your username"
              :disabled="authStore.isLoading"
              required
            />
          </div>

          <div>
            <ULabel for="password">Password</ULabel>
            <UInput
              id="password"
              v-model="form.password"
              type="password"
              placeholder="Enter your password"
              :disabled="authStore.isLoading"
              required
            />
          </div>

          <!-- Show error if exists -->
          <UAlert
            v-if="error"
            color="red"
            variant="soft"
            :description="error"
          />

          <div class="flex flex-col space-y-2">
            <UButton
              type="submit"
              :loading="authStore.isLoading"
              block
            >
              {{ isRegisterMode ? 'Register' : 'Login' }}
            </UButton>

            <UButton
              @click="toggleMode"
              variant="ghost"
              size="sm"
              :disabled="authStore.isLoading"
              block
            >
              {{ isRegisterMode ? 'Already have an account? Login' : 'Need an account? Register' }}
            </UButton>
          </div>
        </UForm>
      </div>
    </Transition>

    <!-- Click outside overlay to close -->
    <div
      v-if="isExpanded"
      class="fixed inset-0 z-40"
      @click="closeLogin"
    ></div>
  </div>
</template>

<script setup lang="ts">
const authStore = useAuthStore()

const isExpanded = ref(false)
const isRegisterMode = ref(false)
const error = ref('')

const form = reactive({
  username: '',
  password: ''
})

const toggleLogin = () => {
  isExpanded.value = !isExpanded.value
  if (!isExpanded.value) {
    resetForm()
  }
}

const closeLogin = () => {
  isExpanded.value = false
  resetForm()
}

const toggleMode = () => {
  isRegisterMode.value = !isRegisterMode.value
  error.value = ''
}

const resetForm = () => {
  form.username = ''
  form.password = ''
  error.value = ''
  isRegisterMode.value = false
}

const handleSubmit = async () => {
  error.value = ''

  if (!form.username || !form.password) {
    error.value = 'Please fill in all fields'
    return
  }

  if (form.password.length < 6) {
    error.value = 'Password must be at least 6 characters long'
    return
  }

  try {
    let result
    if (isRegisterMode.value) {
      result = await authStore.register(form.username, form.password)
    } else {
      result = await authStore.login(form.username, form.password)
    }

    if (result.success) {
      closeLogin()
    } else {
      error.value = result.error || 'Authentication failed'
    }
  } catch (err: any) {
    error.value = err.message || 'An unexpected error occurred'
  }
}

// Initialize auth on component mount
onMounted(() => {
  authStore.initAuth()
})
</script>
