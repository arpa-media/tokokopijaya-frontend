<template>
  <aside class="w-28 sm:w-40 md:w-52 shrink-0 border-r bg-white flex flex-col min-h-0">
    <div class="shrink-0 p-2 border-b">
      <button
        class="w-full h-11 rounded-xl text-sm font-bold border active:scale-[0.99]"
        :class="cart.activeCategoryId === null ? 'bg-gray-900 text-white border-gray-900' : 'bg-white hover:bg-gray-50'"
        @click="cart.setActiveCategory(null)"
      >
        All
      </button>
    </div>

    <div class="flex-1 min-h-0 p-2 space-y-2 overflow-y-auto">
      <button
        v-for="c in cart.categories"
        :key="c.id"
        class="w-full min-h-12 rounded-xl border px-2 py-2 text-left active:scale-[0.99]"
        :class="cart.activeCategoryId === c.id ? 'bg-gray-900 text-white border-gray-900' : 'bg-white hover:bg-gray-50'"
        @click="cart.setActiveCategory(c.id)"
      >
        <div class="font-bold text-sm leading-tight line-clamp-2">
          {{ c.name }}
        </div>
      </button>
    </div>
  </aside>
</template>

<script setup>
import { useCartStore } from '@/stores/cartStore'
const cart = useCartStore()
</script>
