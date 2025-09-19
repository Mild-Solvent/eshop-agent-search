<template>
  <div class="min-h-screen bg-gray-50 flex flex-col">
    <!-- Header -->
    <header class="bg-white border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16">
          <!-- Logo/Brand -->
          <div class="flex-shrink-0">
            <NuxtLink to="/" class="flex items-center space-x-3">
              <div class="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Icon name="heroicons:magnifying-glass" class="w-5 h-5 text-white" />
              </div>
              <span class="text-xl font-semibold text-gray-900">
                E-shop Agent Search
              </span>
            </NuxtLink>
          </div>

          <!-- Navigation -->
          <nav class="hidden md:flex items-center space-x-8">
            <NuxtLink 
              to="/" 
              class="text-gray-600 hover:text-gray-900 px-3 py-2 text-sm font-medium"
              active-class="text-blue-600"
            >
              Search
            </NuxtLink>
          </nav>

          <!-- User actions -->
          <div class="flex items-center space-x-4">
            <LoginButton />
          </div>
        </div>
      </div>
    </header>

    <!-- Main content -->
    <main class="flex-1 flex flex-col">
      <slot />
    </main>

    <!-- Footer -->
    <footer class="bg-white border-t border-gray-200 mt-auto">
      <div class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between">
          <div class="text-sm text-gray-600">
            © 2025 E-shop Agent Search. Built with Nuxt 3 & AI agents.
          </div>
          
          <div class="flex items-center space-x-6 text-sm text-gray-500">
            <span>Supported e-shops:</span>
            <div class="flex flex-wrap gap-2">
              <span 
                v-for="eshop in featuredEshops" 
                :key="eshop"
                class="bg-gray-100 px-2 py-1 rounded text-xs"
              >
                {{ eshop }}
              </span>
              <span class="text-gray-400">& more...</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
// Featured e-shops to show in footer
const featuredEshops = [
  'macma.sk',
  'anatex.sk', 
  'helma365.eu',
  'utteam.com',
  'falk-ross.eu'
]
</script>
