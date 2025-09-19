<template>
  <div class="file-preview">
    <div v-if="loading" class="flex items-center justify-center h-24 bg-gray-100 rounded">
      <Icon name="heroicons:arrow-path" class="w-6 h-6 text-gray-400 animate-spin" />
    </div>
    
    <div v-else-if="error" class="flex items-center justify-center h-24 bg-red-50 rounded">
      <Icon name="heroicons:exclamation-triangle" class="w-6 h-6 text-red-400" />
    </div>
    
    <div v-else-if="file" class="relative group">
      <!-- Image preview -->
      <img 
        v-if="file.mimeType.startsWith('image/')"
        :src="`/api/files/${file.id}/preview`"
        :alt="file.originalName"
        class="w-full h-24 object-cover rounded cursor-pointer hover:opacity-75 transition-opacity"
        @click="openFile"
      />
      
      <!-- Document preview -->
      <div 
        v-else
        class="flex flex-col items-center justify-center h-24 bg-gray-100 rounded cursor-pointer hover:bg-gray-200 transition-colors"
        @click="openFile"
      >
        <Icon 
          :name="getFileIcon(file.mimeType)" 
          class="w-8 h-8 text-gray-600 mb-1"
        />
        <span class="text-xs text-gray-600 truncate px-2">{{ file.originalName }}</span>
        <span class="text-xs text-gray-400">{{ formatFileSize(file.size) }}</span>
      </div>
      
      <!-- File info overlay -->
      <div class="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all rounded flex items-end p-2 opacity-0 group-hover:opacity-100">
        <div class="bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded truncate">
          {{ file.originalName }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  fileId: string
}

const props = defineProps<Props>()
const authStore = useAuthStore()

const file = ref<any>(null)
const loading = ref(true)
const error = ref(false)

const getFileIcon = (mimeType: string) => {
  if (mimeType.includes('pdf')) return 'heroicons:document-text'
  if (mimeType.includes('word')) return 'heroicons:document-text'
  if (mimeType.includes('sheet') || mimeType.includes('excel')) return 'heroicons:table-cells'
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return 'heroicons:presentation-chart-bar'
  return 'heroicons:document'
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

const openFile = () => {
  if (file.value) {
    window.open(`/api/files/${file.value.id}/download`, '_blank')
  }
}

const loadFile = async () => {
  try {
    loading.value = true
    error.value = false
    
    file.value = await $fetch(`/api/files/${props.fileId}`, {
      headers: authStore.getAuthHeaders()
    })
  } catch (err) {
    console.error('Failed to load file:', err)
    error.value = true
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadFile()
})

watch(() => props.fileId, () => {
  loadFile()
})
</script>
