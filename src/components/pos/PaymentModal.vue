<template>
  <div v-if="cart.ui.payment.open" class="fixed inset-0 z-50">
    <div class="absolute inset-0 bg-black/40" @click="cart.closePayment()"></div>

    <div class="absolute inset-x-0 bottom-0 md:inset-0 md:flex md:items-center md:justify-center">
      <div
        class="bg-white w-full md:w-[980px] rounded-t-2xl md:rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col
               max-h-[calc(100vh-64px-env(safe-area-inset-bottom))] md:max-h-[calc(100vh-48px)]"
      >
        <!-- Header -->
        <div class="px-4 py-3 border-b bg-gray-50 flex items-center justify-between">
          <button
            class="h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm font-bold text-gray-700
                   hover:bg-gray-50 active:scale-[0.99]"
            @click="cart.closePayment()"
          >
            Close
          </button>

          <div class="text-center">
            <div class="font-extrabold text-base tracking-tight">Payment</div>
            <div class="text-xs text-gray-500">
              Total: <span class="font-extrabold text-gray-900">Rp {{ formatRp(cart.total) }}</span>
            </div>
          </div>

          <div class="w-[84px]"></div>
        </div>

        <!-- Body -->
        <div class="flex-1 min-h-0 overflow-auto p-4 bg-gray-50">
          <!-- ✅ 2 area: payment + draft receipt -->
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <!-- LEFT: payment area (span 2 on desktop) -->
            <div class="lg:col-span-2">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <!-- methods -->
                <div class="rounded-xl border border-gray-200 bg-white p-3">
                  <div class="text-sm font-extrabold text-gray-900 mb-2">Payment Method</div>

                  <div v-if="cart.loading.paymentMethods" class="text-sm text-gray-500">
                    Loading payment methods...
                  </div>

                  <div v-else class="grid grid-cols-2 gap-2">
                    <button
                      v-for="pm in cart.paymentMethods"
                      :key="pm.id"
                      class="min-h-[44px] h-14 rounded-xl border px-3 text-left active:scale-[0.99]
                             transition-colors"
                      :class="
                        cart.ui.payment.method?.id === pm.id
                          ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                          : 'bg-white border-gray-200 text-gray-800 hover:bg-blue-50 hover:border-blue-300'
                      "
                      @click="cart.selectPaymentMethod(pm)"
                      type="button"
                    >
                      <div class="font-extrabold leading-tight">{{ pm.name }}</div>
                      <div class="text-xs opacity-80">{{ pm.type }}</div>
                    </button>
                  </div>
                </div>

                <!-- cash keypad / submit -->
                <div class="space-y-3">
                  <!-- summary (tetap ada) -->
                  <div class="rounded-xl border border-gray-200 bg-white p-3 text-sm">
                    <div class="flex justify-between">
                      <span class="text-gray-600">Subtotal</span>
                      <span class="font-extrabold text-gray-900">Rp {{ formatRp(cart.subtotal) }}</span>
                    </div>
                    <div class="flex justify-between mt-1">
                      <span class="text-gray-600">{{ cart.discount_meta?.label || 'Discount' }}</span>
                      <span class="font-extrabold text-gray-900">- Rp {{ formatRp(cart.discount_amount) }}</span>
                    </div>
                    <div class="flex justify-between mt-1">
                      <span class="text-gray-600">{{ cart.tax_label }}</span>
                      <span class="font-extrabold text-gray-900">Rp {{ formatRp(cart.tax_amount) }}</span>
                    </div>
                    <div class="h-px bg-gray-200 my-2"></div>
                    <div class="flex justify-between text-base">
                      <span class="font-extrabold text-gray-900">Total</span>
                      <span class="font-extrabold text-gray-900">Rp {{ formatRp(cart.total) }}</span>
                    </div>
                  </div>

                  <div v-if="cart.ui.payment.method?.type === 'CASH'">
                    <div class="rounded-xl border border-gray-200 bg-white p-3">
                      <CashKeypad v-model="cashPaid" :total="cart.total" />

                      <div class="mt-3 rounded-xl border border-gray-200 bg-gray-50 p-3">
                        <div class="flex justify-between text-sm">
                          <span class="text-gray-600">Change</span>
                          <span class="font-extrabold text-gray-900">Rp {{ formatRp(changeAmount) }}</span>
                        </div>
                        <div v-if="cashPaid < cart.total" class="text-xs text-red-600 mt-1">
                          Amount paid is less than total.
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    class="min-h-[44px] h-14 w-full rounded-xl text-white text-lg font-extrabold
                           active:scale-[0.99] disabled:opacity-50 transition-colors"
                    :class="canSubmit ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-300'"
                    :disabled="!canSubmit"
                    @click="pay()"
                    type="button"
                  >
                    {{ cart.loading.checkout ? 'PROCESSING...' : 'PAY NOW' }}
                  </button>

                  <!-- Patch-8: Save/Open Bill + Clear Discount -->
                  <div v-if="(cart.items || []).length > 0" class="mt-2 grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      class="min-h-[44px] h-11 rounded-xl border border-gray-200 bg-white text-xs font-extrabold
                             text-gray-700 hover:bg-gray-50 active:scale-[0.99]"
                      @click="onSaveBillFromPayment()"
                    >
                      Save Bill
                    </button>
                    <button
                      type="button"
                      class="min-h-[44px] h-11 rounded-xl border border-gray-200 bg-white text-xs font-extrabold
                             text-gray-700 hover:bg-gray-50 active:scale-[0.99]"
                      @click="onOpenBillFromPayment()"
                    >
                      Open Bill
                    </button>
                    <button
                      type="button"
                      class="min-h-[44px] h-11 rounded-xl border border-amber-200 bg-white text-xs font-extrabold
                             text-amber-700 hover:bg-amber-50 active:scale-[0.99]"
                      @click="cart.clearDiscount()"
                    >
                      Clear Disc
                    </button>
                  </div>

                  <div v-if="cart.ui.payment.error" class="text-sm text-red-600">
                    {{ cart.ui.payment.error }}
                  </div>
                </div>
              </div>
            </div>

            <!-- RIGHT: ✅ Draft receipt preview -->
            <div class="lg:col-span-1">
              <div class="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                <div class="flex items-start justify-between">
                  <div>
                    <div class="text-sm font-extrabold text-gray-900">Draft Receipt</div>
                    <div class="text-xs text-gray-500">Preview</div>
                  </div>
                  <div class="text-xs font-bold text-gray-600">
                    {{ dateTimeText }}
                  </div>
                </div>

                <div class="my-3 border-t border-dashed border-gray-300"></div>

                <!-- items -->
                <div class="space-y-2 text-xs text-gray-800 max-h-[360px] overflow-auto pr-1">
                  <div
                    v-for="(it, idx) in (cart.items || [])"
                    :key="it.id || idx"
                    class="flex items-start justify-between gap-2"
                  >
                    <div class="min-w-0">
                      <div class="font-medium text-gray-900 truncate">
                        {{ it.product_name || it.name || 'Item' }}
                      </div>
                      <div class="mt-0.5">
                        <span
                          class="inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-extrabold"
                          :class="
                            String(it.channel || cart.channel || '').toUpperCase() === 'DINE_IN'
                              ? 'border-blue-200 bg-blue-50 text-blue-700'
                              : String(it.channel || cart.channel || '').toUpperCase() === 'TAKEAWAY'
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : 'border-purple-200 bg-purple-50 text-purple-700'
                          "
                        >
                          {{
                            String(it.channel || cart.channel || '').toUpperCase() === 'DINE_IN'
                              ? 'DINE IN'
                              : String(it.channel || cart.channel || '').toUpperCase() === 'TAKEAWAY'
                                ? 'TAKEAWAY'
                                : 'DELIVERY'
                          }}
                        </span>
                      </div>
                      <!-- PATCH-CAP-01: show item notes in draft receipt preview (if any) -->
                      <div
                        v-if="it.variant_name || it.note"
                        class="text-[11px] text-gray-500 break-words whitespace-normal leading-snug"
                      >
                        <span v-if="it.variant_name" class="font-medium">{{ it.variant_name }}</span>
                        <span v-if="it.note" class="text-gray-600">
                          <span v-if="it.variant_name"> • </span>{{ it.note }}
                        </span>
                      </div>
                      <div class="text-[11px] text-gray-600">
                        {{ it.qty }} x Rp {{ formatRp(it.unit_price || it.price || 0) }}
                      </div>
                    </div>
                    <div class="shrink-0 font-semibold text-gray-900">
                      Rp {{ formatRp(it.line_total || (Number(it.qty || 0) * Number(it.unit_price || it.price || 0))) }}
                    </div>
                  </div>

                  <div v-if="(cart.items || []).length === 0" class="text-xs text-gray-500">
                    No items.
                  </div>
                </div>

                <div class="my-3 border-t border-dashed border-gray-300"></div>

                <!-- totals (✅ only until Total) -->
                <div class="space-y-1 text-xs text-gray-800">
                  <div class="flex justify-between">
                    <span>Subtotal</span>
                    <span class="font-semibold">Rp {{ formatRp(cart.subtotal) }}</span>
                  </div>

                  <div v-if="Number(cart.discount_amount || 0) > 0" class="flex justify-between">
                    <span>{{ cart.discount_meta?.label || 'Discount' }}</span>
                    <span class="font-semibold">- Rp {{ formatRp(cart.discount_amount) }}</span>
                  </div>

                  <div class="flex justify-between">
                    <span>{{ cart.tax_label }}</span>
                    <span class="font-semibold">Rp {{ formatRp(cart.tax_amount) }}</span>
                  </div>

                  <div class="h-px bg-gray-200 my-2"></div>

                  <div class="flex justify-between text-sm">
                    <span class="font-extrabold text-gray-900">Total</span>
                    <span class="font-extrabold text-gray-900">Rp {{ formatRp(cart.total) }}</span>
                  </div>
                </div>

                <!-- ✅ UNPAID label -->
                <div class="mt-4 rounded-xl border border-gray-200 bg-gray-50 px-3 py-3 text-center">
                  <div class="text-[11px] font-bold text-gray-500 tracking-widest">STATUS</div>
                  <div class="mt-1 text-lg font-extrabold text-gray-900 tracking-wide">UNPAID</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer tip -->
        <div class="shrink-0 px-4 py-3 border-t bg-white text-xs text-gray-500">
          Tip: Cashless will auto pay exact total.
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useCartStore, formatRp } from '@/stores/cartStore'
import { useUiStore } from '@/stores/ui'
import CashKeypad from '@/components/pos/CashKeypad.vue'

const cart = useCartStore()
const ui = useUiStore()
const cashPaid = ref(0)

watch(
  () => cart.ui.payment.open,
  (open) => {
    if (!open) return
    cashPaid.value = 0
    cart.ui.payment.error = null
  }
)

watch(
  () => cart.ui.payment.method?.type,
  (type) => {
    if (type !== 'CASH') cashPaid.value = 0
  }
)

const changeAmount = computed(() => Math.max(0, (cashPaid.value || 0) - (cart.total || 0)))

const canSubmit = computed(() => {
  if (cart.loading.checkout) return false
  if (!cart.ui.payment.method) return false
  if (cart.items.length === 0) return false
  if (cart.ui.payment.method.type === 'CASH') {
    return (cashPaid.value || 0) >= (cart.total || 0)
  }
  return true
})

const dateTimeText = computed(() => {
  const d = new Date()
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d)
  } catch {
    return d.toLocaleString('id-ID')
  }
})

async function onSaveBillFromPayment() {
  cart.saveBill()
  ui.showToast('success', 'Bill tersimpan', 'Transaksi belum dibayar disimpan sebagai Open Bill.')
  cart.closePayment()
}

function onOpenBillFromPayment() {
  cart.openBillsModal()
}

async function pay() {
  cart.ui.payment.error = null
  const amountPaid = cart.ui.payment.method?.type === 'CASH' ? cashPaid.value : cart.total
  await cart.checkout(amountPaid)
}
</script>
