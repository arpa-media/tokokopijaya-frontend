<template>
  <div v-if="cart.ui.cartItem?.open" class="fixed inset-0 z-50">
    <!-- backdrop -->
    <div class="absolute inset-0 bg-black/40" @click="close"></div>

    <!-- modal -->
    <div class="absolute inset-x-0 bottom-0 md:inset-0 md:flex md:items-center md:justify-center">
      <div
        class="bg-white w-full md:w-[560px] rounded-t-3xl md:rounded-3xl shadow-xl border overflow-hidden flex flex-col
               max-h-[calc(100vh-64px-env(safe-area-inset-bottom))] md:max-h-[calc(100vh-48px)]"
      >
        <!-- header -->
        <div class="p-4 border-b flex items-center justify-between">
          <div class="min-w-0">
            <div class="font-extrabold text-lg">Edit Item</div>
            <div class="text-sm text-gray-600 truncate">
              {{ item?.product_name || '-' }}
              <span v-if="item?.variant_name" class="text-gray-400">•</span>
              <span v-if="item?.variant_name">{{ item.variant_name }}</span>
            </div>
          </div>
          <button class="h-10 px-3 rounded-xl border font-semibold" @click="close">Close</button>
        </div>

        <!-- error -->
        <div v-if="cart.ui.cartItem?.error" class="px-4 pt-4">
          <div class="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 whitespace-pre-line">
            {{ cart.ui.cartItem.error }}
          </div>
        </div>

        <!-- body -->
        <div class="flex-1 min-h-0 overflow-auto p-4 space-y-4 bg-gray-50">
          <div class="rounded-2xl border border-gray-200 bg-white p-4">
            <div class="text-sm font-extrabold text-gray-900">Channel</div>
            <div class="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                class="min-h-[44px] h-11 rounded-xl border font-extrabold active:scale-[0.99] transition-colors"
                :class="item?.channel==='DINE_IN' ? activeBtn : idleBtn"
                @click="setChannel('DINE_IN')"
              >
                DINE IN
              </button>
              <button
                type="button"
                class="min-h-[44px] h-11 rounded-xl border font-extrabold active:scale-[0.99] transition-colors"
                :class="item?.channel==='TAKEAWAY' ? activeBtn : idleBtn"
                @click="setChannel('TAKEAWAY')"
              >
                TAKEAWAY
              </button>
            </div>
            <div class="mt-2 text-xs text-gray-500">
              Catatan: DELIVERY tidak bisa dicampur dengan Dine In/Takeaway.
            </div>
          </div>

          <div class="rounded-2xl border border-gray-200 bg-white p-4">
            <div class="text-sm font-extrabold text-gray-900">Notes (opsional)</div>
            <textarea
              v-model="noteDraft"
              rows="3"
              class="mt-2 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm
                     focus:outline-none focus:ring-2 focus:ring-blue-200"
              placeholder="Contoh: less sugar, no ice, extra hot..."
            ></textarea>
            <div class="mt-2 flex items-center justify-between">
              <div class="text-xs text-gray-500">Akan muncul di struk jika diisi.</div>
              <button
                type="button"
                class="h-10 px-3 rounded-xl border border-gray-200 bg-white text-sm font-extrabold text-gray-700
                       hover:bg-gray-50 active:scale-[0.99]"
                @click="clearNote"
              >
                Clear
              </button>
            </div>
          </div>
        </div>

        <!-- footer -->
        <div class="shrink-0 p-4 border-t bg-white">
          <button
            class="w-full min-h-[44px] h-12 rounded-2xl bg-blue-600 text-white font-extrabold
                   hover:bg-blue-700 active:scale-[0.99]"
            @click="save"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useCartStore } from '@/stores/cartStore'

const cart = useCartStore()

const activeBtn = 'bg-blue-600 border-blue-700 text-white'
const idleBtn = 'bg-white border-gray-200 text-gray-700 hover:bg-blue-50 hover:border-blue-300'

const item = computed(() => {
  const key = cart.ui.cartItem?.key
  if (!key) return null
  return (cart.items || []).find((x) => x.key === key) || null
})

const noteDraft = ref('')
watch(
  () => item.value?.note,
  (v) => {
    noteDraft.value = v ? String(v) : ''
  },
  { immediate: true }
)

function close() {
  cart.closeCartItem()
}

function setChannel(ch) {
  if (!item.value?.key) return
  cart.setCartItemChannel(item.value.key, ch)
}

function clearNote() {
  noteDraft.value = ''
}

function save() {
  if (!item.value?.key) return
  cart.setCartItemNote(item.value.key, noteDraft.value)
  close()
}
</script>
