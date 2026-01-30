<template>
  <div v-if="cart.ui.variant.open" class="fixed inset-0 z-50">
    <div class="absolute inset-0 bg-black/40" @click="cart.closeVariant()"></div>

    <div class="absolute inset-x-0 bottom-0 md:inset-0 md:flex md:items-center md:justify-center">
      <div
        class="bg-white w-full md:w-[560px] rounded-t-2xl md:rounded-2xl shadow-2xl border border-gray-200 overflow-hidden
               max-h-[calc(100vh-64px-env(safe-area-inset-bottom))] md:max-h-[calc(100vh-48px)]"
      >
        <!-- Header -->
        <div class="px-4 py-3 border-b bg-gray-50 flex items-center justify-between">
          <button
            class="h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm font-bold text-gray-700
                   hover:bg-gray-50 active:scale-[0.99]"
            @click="cart.closeVariant()"
          >
            Close
          </button>

          <div class="text-center">
            <div class="font-extrabold text-base tracking-tight">Pilih Varian</div>
            <div class="text-xs text-gray-500 truncate max-w-[260px]">
              {{ cart.ui.variant.product?.name }}
            </div>
          </div>

          <div class="w-[84px]"></div>
        </div>

        <!-- Body -->
        <div class="p-4 overflow-auto bg-gray-50">
          <div class="grid grid-cols-2 gap-2">
            <button
              v-for="v in cart.ui.variant.variants"
              :key="v.id"
              class="min-h-[44px] h-16 rounded-xl border border-gray-200 bg-white text-left px-3
                     hover:bg-blue-50 hover:border-blue-300 active:scale-[0.99] transition-colors"
              @click="cart.chooseVariant(v)"
            >
              <div class="font-extrabold text-sm text-gray-900">{{ v.name }}</div>
              <div class="text-xs text-gray-500 mt-0.5">
                Rp {{ formatRp(getPrice(v)) }}
              </div>
            </button>
          </div>
        </div>

        <div class="px-4 py-3 border-t bg-white text-xs text-gray-500">
          Tip: Tap salah satu varian untuk menambahkan ke cart.
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useCartStore, formatRp } from '@/stores/cartStore'
const cart = useCartStore()

function getPrice(v) {
  const prices = v?.prices || []
  const row = prices.find((p) => p.channel === cart.channel)
  return row ? Number(row.price || 0) : 0
}
</script>
