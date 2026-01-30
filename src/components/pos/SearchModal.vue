<template>
  <div v-if="cart.ui.search?.open" class="fixed inset-0 z-50">
    <div class="absolute inset-0 bg-black/40" @click="close"></div>

    <div class="absolute inset-x-0 bottom-0 md:inset-0 md:flex md:items-center md:justify-center">
      <div
        class="bg-white w-full md:w-[960px] rounded-t-2xl md:rounded-2xl shadow-2xl border border-gray-200
               max-h-[calc(100vh-64px-env(safe-area-inset-bottom))] md:max-h-[calc(100vh-48px)]
               flex flex-col overflow-hidden"
      >
        <!-- Header -->
        <div class="px-4 py-3 border-b bg-gray-50 flex items-center justify-between">
          <button
            class="h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm font-bold text-gray-700
                   hover:bg-gray-50 active:scale-[0.99]"
            @click="close"
          >
            Close
          </button>

          <div class="text-center">
            <div class="font-extrabold text-base tracking-tight">Search Product</div>
            <div class="text-xs text-gray-500">Touch keyboard</div>
          </div>

          <button
            class="h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm font-bold text-gray-700
                   hover:bg-gray-50 active:scale-[0.99]"
            @click="clear"
          >
            Clear
          </button>
        </div>

        <!-- Body -->
        <div class="flex-1 min-h-0 overflow-auto p-4 bg-gray-50 grid grid-cols-1 md:grid-cols-2 gap-4">
          <!-- LEFT: input -->
          <div class="space-y-3">
            <div class="rounded-xl border border-gray-200 bg-white p-3 space-y-2">
              <label class="text-sm font-extrabold text-gray-900">Keyword</label>

              <!-- input tetap ada supaya kelihatan, tapi kita fokus panel kanan -->
              <input
                ref="qInput"
                v-model="q"
                class="min-h-[44px] h-12 w-full rounded-lg border border-gray-200 px-3 text-lg font-extrabold
                       focus:outline-none focus:ring-2 focus:ring-blue-200"
                placeholder="Cari produk..."
                readonly
              />

              <div class="text-xs text-gray-500">
                Ketik via keyboard panel kanan (touch friendly).
              </div>
            </div>

            <div class="rounded-xl border border-gray-200 bg-white p-3">
              <div class="text-sm text-gray-600">
                Hasil filter akan mengikuti keyword ini.
              </div>
            </div>
          </div>

          <!-- RIGHT: keyboard -->
          <div class="rounded-xl border border-gray-200 bg-white p-3 space-y-3">
            <div class="text-sm font-extrabold text-gray-900">Keyboard</div>

            <div class="space-y-2">
              <div class="grid grid-cols-10 gap-2">
                <button
                  v-for="k in row1"
                  :key="'r1-'+k"
                  class="min-h-[44px] h-10 rounded-lg border border-gray-200 font-extrabold
                         hover:bg-blue-50 hover:border-blue-300 active:scale-[0.98] transition-colors"
                  @click="typeChar(k)"
                >
                  {{ k }}
                </button>
              </div>
              <div class="grid grid-cols-9 gap-2">
                <button
                  v-for="k in row2"
                  :key="'r2-'+k"
                  class="min-h-[44px] h-10 rounded-lg border border-gray-200 font-extrabold
                         hover:bg-blue-50 hover:border-blue-300 active:scale-[0.98] transition-colors"
                  @click="typeChar(k)"
                >
                  {{ k }}
                </button>
              </div>
              <div class="grid grid-cols-9 gap-2">
                <button
                  v-for="k in row3"
                  :key="'r3-'+k"
                  class="min-h-[44px] h-10 rounded-lg border border-gray-200 font-extrabold
                         hover:bg-blue-50 hover:border-blue-300 active:scale-[0.98] transition-colors"
                  @click="typeChar(k)"
                >
                  {{ k }}
                </button>
              </div>

              <div class="grid grid-cols-3 gap-2">
                <button
                  class="min-h-[44px] h-11 rounded-lg border border-gray-200 font-extrabold hover:bg-gray-50 active:scale-[0.98]"
                  @click="typeChar(' ')"
                >
                  Space
                </button>
                <button
                  class="min-h-[44px] h-11 rounded-lg border border-gray-200 font-extrabold hover:bg-gray-50 active:scale-[0.98]"
                  @click="backspace"
                >
                  ⌫
                </button>
                <button
                  class="min-h-[44px] h-11 rounded-lg border border-gray-200 font-extrabold hover:bg-gray-50 active:scale-[0.98]"
                  @click="clear"
                >
                  Clear
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="p-4 border-t bg-white flex gap-2">
          <button
            class="flex-1 min-h-[44px] h-12 rounded-xl border border-gray-200 bg-white font-extrabold hover:bg-gray-50 active:scale-[0.99]"
            @click="close"
          >
            Cancel
          </button>
          <button
            class="flex-1 min-h-[44px] h-12 rounded-xl bg-blue-600 text-white font-extrabold hover:bg-blue-700 active:scale-[0.99]"
            @click="apply"
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'
import { useCartStore } from '@/stores/cartStore'

const cart = useCartStore()

const q = ref('')
const qInput = ref(null)

const row1 = ['Q','W','E','R','T','Y','U','I','O','P']
const row2 = ['A','S','D','F','G','H','J','K','L']
const row3 = ['Z','X','C','V','B','N','M']

watch(
  () => cart.ui.search?.open,
  async (open) => {
    if (!open) return
    q.value = cart.searchQuery || ''
    await nextTick()
    // input readonly; fokus optional buat highlight text
    qInput.value?.focus()
  }
)

function typeChar(ch) {
  q.value += String(ch)
}
function backspace() {
  q.value = q.value.slice(0, -1)
}
function clear() {
  q.value = ''
}
function apply() {
  cart.setSearchQuery(String(q.value || ''))
  close()
}
function close() {
  cart.closeSearch()
}
</script>
