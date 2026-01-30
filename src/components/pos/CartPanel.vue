<template>
  <aside :class="wrapperClass" class="border-l bg-white flex flex-col min-h-0">
    <!-- Header -->
    <div class="shrink-0 px-3 py-3 border-b bg-white">
      <div class="flex items-center justify-between gap-2">
        <div class="min-w-0">
          <div class="font-extrabold text-base tracking-tight">Cart</div>
          <div class="text-xs text-gray-500 truncate">
            {{ channelLabel }} • {{ cart.items.length }} item(s)
          </div>
        </div>

        <button
          class="h-10 px-3 rounded-lg border border-gray-200 text-sm font-bold
                 text-gray-700 hover:bg-gray-50 active:scale-[0.99] disabled:opacity-50"
          :disabled="cart.items.length === 0"
          @click="cart.clearCart()"
        >
          Clear
        </button>
      </div>
    </div>

    <!-- Patch: Bill Name must be set before ordering -->
    <div class="shrink-0 px-3 py-3 border-b bg-white">
      <div class="flex items-center justify-between gap-2">
        <div class="min-w-0">
          <div class="text-xs font-extrabold text-gray-600">Bill Name (wajib)</div>
          <div class="mt-1">
            <span
              class="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-bold"
              :class="String(cart.bill_name||'').trim() ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-amber-50 border-amber-200 text-amber-700'"
            >
              <span class="opacity-80">Bill:</span>
              <span class="font-extrabold truncate max-w-[180px]">{{ cart.bill_name || '—' }}</span>
            </span>
          </div>
        </div>

        <button
          class="h-11 px-4 rounded-xl bg-blue-600 text-white text-sm font-extrabold hover:bg-blue-700 active:scale-[0.99]"
          @click="cart.openBillName('BILL_NAME')"
        >
          Set Bill Name
        </button>
      </div>
    </div>

    <!-- Items (scrolls) -->
    <div class="flex-1 min-h-0 overflow-y-auto px-3 py-3 space-y-2 bg-gray-50">
      <div v-if="cart.items.length === 0" class="text-sm text-gray-500 p-3">
        Tap product to add.
      </div>

      <div
        v-for="it in cart.items"
        :key="it.key"
        class="rounded-xl border border-gray-200 bg-white overflow-hidden cursor-pointer" @click="cart.openCartItem(it.key)"
      >
        <!-- Row top: name + remove -->
        <div class="px-3 pt-3 pb-2">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <div class="font-extrabold text-sm leading-snug line-clamp-2 text-gray-900">
                {{ it.product_name }}
              </div>

              <div class="mt-0.5 flex flex-wrap items-center gap-2">
                <div v-if="it.variant_name" class="text-xs text-gray-500">
                  {{ it.variant_name }}
                </div>
                <!-- PATCH14-NOTES-IN-CART-01: show product note inside cart card -->
                <div
                  v-if="it.note"
                  class="text-xs text-gray-600 italic line-clamp-1"
                  :title="it.note"
                >
                  • {{ it.note }}
                </div>
                <span
                  class="inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-extrabold"
                  :class="
                    it.channel === 'DINE_IN'
                      ? 'border-blue-200 bg-blue-50 text-blue-700'
                      : it.channel === 'TAKEAWAY'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-purple-200 bg-purple-50 text-purple-700'
                  "
                >
                  {{ it.channel === 'DINE_IN' ? 'DINE IN' : it.channel === 'TAKEAWAY' ? 'TAKEAWAY' : 'DELIVERY' }}
                </span>
              </div>

              <div class="mt-1 flex items-center justify-between gap-2">
                <div class="text-[11px] text-gray-500">
                  Rp {{ formatRp(it.unit_price) }}
                </div>
                <div class="text-[11px] font-bold text-gray-700">
                  Sub: Rp {{ formatRp(it.line_total) }}
                </div>
              </div>
            </div>

            <button
              class="h-9 w-9 rounded-lg border border-gray-200 bg-white
                     text-gray-500 hover:bg-gray-50 hover:text-gray-700 active:scale-[0.99]"
              @click.stop="cart.removeItem(it.key)"
              title="Remove"
            >
              ✕
            </button>
          </div>
        </div>

        <!-- Qty controls (Moka-ish pill) -->
        <div class="px-3 pb-3">
          <div class="flex items-center justify-between gap-2">
            <button
              class="h-10 w-12 rounded-lg border border-gray-200 bg-white
                     font-extrabold text-lg text-gray-800 hover:bg-gray-50 active:scale-[0.99]"
              @click.stop="cart.decQty(it.key)"
            >
              −
            </button>

            <div class="flex-1 h-10 rounded-lg bg-gray-100 border border-gray-200
                        flex items-center justify-center">
              <span class="text-sm font-extrabold text-gray-900">{{ it.qty }}</span>
            </div>

            <button
              class="h-10 w-12 rounded-lg border border-gray-200 bg-white
                     font-extrabold text-lg text-gray-800 hover:bg-gray-50 active:scale-[0.99]"
              @click.stop="cart.incQty(it.key)"
            >
              +
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Totals (fixed) -->
    <div class="shrink-0 px-3 py-3 border-t bg-white">
      <!-- Customer badge (optional) -->
      <div v-if="cart.customer" class="mb-3">
        <!-- PATCH-CUSTOMER-UI-01: click customer badge to clear customer from cart -->
        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-[11px] font-bold text-gray-700 hover:bg-gray-100 active:scale-[0.99]"
          @click="cart.clearCustomer()"
          title="Tap to clear customer"
        >
          <span class="opacity-80">Customer:</span>
          <span class="font-extrabold">{{ cart.customer.phone || cart.customer.name }}</span>
          <span class="ml-1 text-[10px] font-extrabold text-gray-500">(clear)</span>
        </button>
      </div>

      <!-- Summary -->
      <div class="rounded-xl border border-gray-200 bg-white p-3">
        <div class="space-y-1.5 text-sm">
          <div class="flex justify-between">
            <span class="text-gray-600">Subtotal</span>
            <span class="font-bold text-gray-900">Rp {{ formatRp(cart.subtotal) }}</span>
          </div>
          
          <div class="flex justify-between items-center">
            <button
              class="text-blue-700 font-bold text-xs underline underline-offset-2"
              @click="cart.openDiscount()"
            >
              Discount
            </button>
            <span class="font-bold text-gray-900">- Rp {{ formatRp(cart.discount_amount) }}</span>
          </div>

          <div class="flex justify-between">
            <span class="text-gray-600">{{ cart.tax_label }}</span>
            <span class="font-bold text-gray-900">Rp {{ formatRp(cart.tax_amount) }}</span>
          </div>

          <div class="h-px bg-gray-200 my-2"></div>

          <div class="flex justify-between text-base">
            <span class="font-extrabold text-gray-900">Total</span>
            <span class="font-extrabold text-gray-900">Rp {{ formatRp(cart.total) }}</span>
          </div>
        </div>
      </div>

      <!-- Open / Save Bill controls -->
      <div class="mt-3">
        <!-- Before bill name: show Open Bill only (always active) -->
        <button
          v-if="!String(cart.bill_name||'').trim()"
          class="w-full min-h-[44px] h-11 rounded-xl border border-gray-200 bg-white text-sm font-extrabold text-gray-700 hover:bg-gray-50 active:scale-[0.99]"
          @click="cart.openBillsModal()"
        >
          Open Bill
        </button>

        <!-- After bill name: show Save + Open -->
        <div v-else class="grid grid-cols-2 gap-2">
          <button
            class="min-h-[44px] h-11 rounded-xl border border-gray-200 bg-white text-sm font-extrabold
                   text-gray-700 hover:bg-gray-50 active:scale-[0.99]"
            @click="onSaveBill()"
          >
            Save Bill
          </button>
          <button
            class="min-h-[44px] h-11 rounded-xl border border-gray-200 bg-white text-sm font-extrabold
                   text-gray-700 hover:bg-gray-50 active:scale-[0.99]"
            @click="cart.openBillsModal()"
          >
            Open Bill
          </button>
        </div>
      </div>

      <!-- Checkout only when cart has items -->
      <button
        v-if="cart.items.length > 0"
        class="w-full mt-3 min-h-[44px] h-14 rounded-xl text-white text-lg font-extrabold
               active:scale-[0.99] disabled:opacity-50 transition-colors bg-blue-600 hover:bg-blue-700"
        :disabled="!String(cart.bill_name||'').trim() || cart.loading.checkout"
        :title="!String(cart.bill_name||'').trim() ? 'Isi Bill Name dulu' : 'Proceed to payment'"
        @click="cart.openPayment()"
      >
        {{ cart.loading.checkout ? 'PROCESSING...' : 'CHECKOUT' }}
      </button>
    </div>
  </aside>
</template>

<script setup>
import { computed } from 'vue'
import { useCartStore, formatRp } from '@/stores/cartStore'
import { useUiStore } from '@/stores/ui'

const props = defineProps({
  mode: { type: String, default: 'admin' },
})

const cart = useCartStore()
const ui = useUiStore()

function onSaveBill() {
  cart.saveBill()
  ui.showToast('success', 'Bill tersimpan', 'Kamu bisa lanjut tambah item atau buka bill lain.')
}

const channelLabel = computed(() => {
  const channels = Array.from(
    new Set((cart.items || []).map((x) => String(x.channel || cart.channel || '').toUpperCase()).filter(Boolean))
  )

  if (channels.length > 1) return 'Dine In + Takeaway'
  const ch = channels[0] || String(cart.channel || '').toUpperCase()
  if (ch === 'DINE_IN') return 'Dine In'
  if (ch === 'TAKEAWAY') return 'Takeaway'
  return 'Delivery'
})

const wrapperClass = computed(() => {
  if (props.mode === 'cashier') {
    return 'w-full flex-[0_0_40%] landscape:flex-[0_0_380px] landscape:w-[380px]'
  }
  return 'w-80 sm:w-96 shrink-0'
})

</script>
