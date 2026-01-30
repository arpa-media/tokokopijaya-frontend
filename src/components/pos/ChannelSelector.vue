<template>
  <div class="flex items-center gap-2">
    <div class="hidden sm:block text-xs text-gray-500 mr-1">Channel</div>
    <div class="flex rounded-2xl border overflow-hidden">
      <button
        v-for="c in channels"
        :key="c.value"
        class="h-10 px-3 text-sm font-bold active:scale-[0.99]"
        :class="cart.channel === c.value ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'"
        @click="setChannel(c.value)"
      >
        {{ c.label }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { useCartStore } from '@/stores/cartStore'
const cart = useCartStore()

const channels = [
  { value: 'DINE_IN', label: 'Dine In' },
  { value: 'TAKEAWAY', label: 'Takeaway' },
  { value: 'DELIVERY', label: 'Delivery' },
]

function setChannel(next) {
  cart.setChannel(next)
}
</script>
