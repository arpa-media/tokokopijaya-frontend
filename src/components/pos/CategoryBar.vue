<template>
  <div class="shrink-0 border-b bg-white">
    <div class="flex items-center gap-2 px-2 py-2 overflow-x-auto no-scrollbar">
      <!-- SEARCH -->
      <button
        class="h-11 shrink-0 rounded-lg px-4 text-sm font-bold border
               bg-white text-gray-700 border-gray-200 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700
               active:scale-[0.99]"
        @click="cart.openSearch()"
      >
        Search
        <span v-if="cart.searchQuery" class="ml-2 text-xs font-extrabold text-blue-700">
          "{{ cart.searchQuery }}"
        </span>
      </button>

      <!-- CategoryBar.vue -->
<button
  v-if="cart.favouriteProductIds?.length >= 0 && cart.isFavouriteActive !== null"
  class="h-11 shrink-0 rounded-lg px-4 text-sm font-bold border transition-colors active:scale-[0.99]"
  :class="cart.isFavouriteActive
    ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
    : 'bg-white text-gray-700 border-gray-200 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700'"
  @click="cart.setFavouriteActive(true); cart.clearSearchQuery(); cart.closeSearch?.()"
>
  Favourite
</button>


      <!-- ALL -->
      <button
  class="h-11 shrink-0 rounded-lg px-4 text-sm font-bold border transition-colors active:scale-[0.99]"
  :class="cart.activeCategoryId === null && !cart.isFavouriteActive
    ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
    : 'bg-white text-gray-700 border-gray-200 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700'"
  @click="cart.setFavouriteActive(false); cart.setActiveCategory(null); cart.clearSearchQuery(); cart.closeSearch()"
>
  All
</button>

      <!-- CATEGORY -->
      <button
        v-for="c in cart.categories"
        :key="c.id"
        class="h-11 shrink-0 rounded-lg px-4 text-sm font-bold border transition-colors active:scale-[0.99]"
        :class="cart.activeCategoryId === c.id
          ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
          : 'bg-white text-gray-700 border-gray-200 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700'"
        @click="cart.setActiveCategory(c.id)"
      >
        <span class="whitespace-nowrap">{{ c.name }}</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { useCartStore } from '@/stores/cartStore'
const cart = useCartStore()
</script>
