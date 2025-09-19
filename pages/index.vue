<template>
  <div class="flex-1 flex flex-col">
    <!-- Welcome section for non-authenticated users -->
    <div v-if="!authStore.isAuthenticated" class="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
      <div class="max-w-4xl mx-auto py-16 px-4 sm:px-6 lg:px-8 text-center">
        <h1 class="text-4xl font-bold mb-4">
          Search Products Across Multiple E-shops
        </h1>
        <p class="text-xl mb-8 opacity-90">
          Use AI agents to automatically search and compare products from your favorite online stores
        </p>
        
        <div class="flex justify-center mb-12">
          <LoginButton />
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div class="bg-white/10 backdrop-blur rounded-lg p-6">
            <Icon name="heroicons:robot" class="w-8 h-8 mb-3" />
            <h3 class="font-semibold mb-2">AI-Powered Agents</h3>
            <p class="text-sm opacity-90">
              Configure smart agents that log into your e-shop accounts and search on your behalf
            </p>
          </div>
          
          <div class="bg-white/10 backdrop-blur rounded-lg p-6">
            <Icon name="heroicons:magnifying-glass" class="w-8 h-8 mb-3" />
            <h3 class="font-semibold mb-2">Multi-Store Search</h3>
            <p class="text-sm opacity-90">
              Search across 11+ supported e-shops simultaneously with a single query
            </p>
          </div>
          
          <div class="bg-white/10 backdrop-blur rounded-lg p-6">
            <Icon name="heroicons:chat-bubble-left-right" class="w-8 h-8 mb-3" />
            <h3 class="font-semibold mb-2">Chat Interface</h3>
            <p class="text-sm opacity-90">
              Interact with your agents through a modern chat interface with file support
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Chat interface for authenticated users -->
    <div v-else class="flex-1 flex flex-col">
      <ChatInterface />
    </div>

    <!-- Features section for non-authenticated users -->
    <div v-if="!authStore.isAuthenticated" class="py-16 bg-white">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-12">
          <h2 class="text-3xl font-bold text-gray-900 mb-4">
            Supported E-commerce Platforms
          </h2>
          <p class="text-lg text-gray-600">
            Currently integrated with these popular online stores
          </p>
        </div>
        
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          <div 
            v-for="eshop in supportedEshops" 
            :key="eshop"
            class="bg-gray-50 rounded-lg p-4 text-center hover:bg-gray-100 transition-colors"
          >
            <div class="w-12 h-12 bg-gray-200 rounded-lg mx-auto mb-3 flex items-center justify-center">
              <Icon name="heroicons:globe-alt" class="w-6 h-6 text-gray-600" />
            </div>
            <div class="font-medium text-sm text-gray-900">{{ eshop }}</div>
          </div>
        </div>
        
        <div class="text-center mt-8">
          <p class="text-gray-600">
            More platforms being added regularly. 
            <NuxtLink to="/contact" class="text-blue-600 hover:text-blue-700">
              Request integration
            </NuxtLink>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { SUPPORTED_ESHOPS } from '~/stores/agent'

const authStore = useAuthStore()

const supportedEshops = SUPPORTED_ESHOPS

// Set page meta
useSeoMeta({
  title: 'E-shop Agent Search - AI-Powered Multi-Store Product Search',
  description: 'Search products across multiple e-commerce sites using intelligent AI agents. Compare prices and find products from 11+ supported online stores.',
  keywords: 'e-commerce, product search, price comparison, AI agents, online shopping'
})

// Initialize auth on page load
onMounted(() => {
  authStore.initAuth()
})
</script>
