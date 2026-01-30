<template>
  <div v-if="cart.ui.receipt.open" class="fixed inset-0 z-50">
    <!-- backdrop -->
    <div class="absolute inset-0 bg-black/40" @click="close"></div>

    <!-- modal container -->
    <div class="absolute inset-x-0 bottom-0 md:inset-0 md:flex md:items-center md:justify-center">
      <div
        class="bg-white w-full md:w-[760px] rounded-t-3xl md:rounded-3xl shadow-xl border overflow-hidden flex flex-col
               max-h-[calc(100vh-64px-env(safe-area-inset-bottom))] md:max-h-[calc(100vh-48px)]"
      >
        <!-- header -->
        <div class="p-4 border-b flex items-center justify-between">
          <div>
            <div class="font-extrabold text-lg">Receipt</div>
            <div class="text-sm text-gray-500">
              {{ sale?.sale_number || sale?.invoice_no || '-' }}
            </div>
          </div>
          <button class="h-10 px-3 rounded-xl border font-semibold" @click="close">
            Close
          </button>
        </div>

        <!-- content -->
        <div class="flex-1 min-h-0 overflow-auto p-4">
          <div v-if="!sale" class="text-sm text-gray-500">No receipt data.</div>

          <!-- RECEIPT CARD (SAMA DENGAN PRINT PAGE) -->
          <div
            v-else
            class="mx-auto w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
          >
            <!-- TOP HEADER -->
            <div class="mt-1 text-xs text-gray-500">
              PT. Bhinneka Karya Jaya Bersama
            </div>
            <div class="mt-1 text-xs text-gray-500">
              Jl. Candi Penataran No. 43.-C, Kec. Mojolangu, Kel. Lowokwaru, Kota Malang, Jawa Timur
            </div>
            <div class="mt-1 text-xs text-gray-500">
              NPWP : 41.740.089.2-652.000
            </div>

            <div class="text-center">
              <img
                :src="logoUrl"
                alt="Logo"
                class="mx-auto h-10 w-auto object-contain mt-2"
              />

              <div class="text-lg font-extrabold text-gray-900">
                TOKO KOPI JAYA
              </div>

              <div class="mt-1 text-lg font-md text-gray-900">
                {{ sale?.outlet?.name || '<<Nama Outlet>>' }}
              </div>
              <div class="mt-1 text-xs text-gray-600">
                {{ sale?.outlet?.address || sale?.outlet_address || '' }}
              </div>

            
            </div>

            <!-- META -->
            <div class="mt-4 text-xs text-gray-700 space-y-1">
              <div class="flex justify-between">
             <span>Receipt # {{ receiptNoShort }}</span>

                <span class="font-mono">{{ dateTimeText }}</span>
              </div>

              <div class="flex justify-between">
                <span>Cashier</span>
                <span class="font-mono">{{ cashierText }}</span>
              </div>

              <div v-if="sale?.bill_name" class="flex justify-between">
                <span>Customer</span>
                <span class="font-semibold">{{ sale.bill_name }}</span>
              </div>
            </div>

            <div class="w-full border-t border-dashed border-gray-300 my-3"></div>

            <div class="text-center font-bold text-gray-500 text-xs">
              Antrian # {{ receiptNo }}
            </div>

            <!-- CHANNEL -->
            <div class="relative my-4 flex justify-center">
              <div class="absolute inset-0 flex items-center" aria-hidden="true">
                <div class="w-full border-t border-dashed border-gray-300"></div>
              </div>
              <div class="relative bg-white px-3 text-xs font-extrabold text-gray-500">
                {{ channelText }}
              </div>
            </div>

            <!-- ITEMS -->
            <div class="space-y-2 text-xs text-gray-800">
              <div
                v-for="(it, idx) in (sale?.items || [])"
                :key="it.id || idx"
                class="flex items-start justify-between gap-2"
              >
                <div class="min-w-0">
                  <div class="font-medium text-gray-900">
                    {{ it.product_name }}
                    <span v-if="String(it.channel||'').toUpperCase()==='TAKEAWAY'" class="ml-1 text-[10px] text-black font-semibold">TAKEAWAY</span>
                  </div>
                  <div class="text-[11px] text-gray-500">
                    {{ it.variant_name }}
                  </div>
                  <div class="text-[11px] text-gray-600">
                    {{ it.qty }} x Rp {{ formatRp(it.unit_price) }}
                  </div>
                  <div v-if="it.note" class="text-[11px] text-gray-700 italic">
                    Note: {{ it.note }}
                  </div>
                </div>
                <div class="shrink-0 font-semibold text-gray-900">
                  Rp {{ formatRp(it.line_total) }}
                </div>
              </div>
            </div>

            <div class="my-4 border-t border-dashed border-gray-300"></div>

            <!-- TOTAL -->
            <div class="space-y-1 text-xs text-gray-800">
              <div class="flex justify-between">
                <span>Subtotal</span>
                <span class="font-semibold">
                  Rp {{ formatRp(sale?.subtotal) }}
                </span>
              </div>

              <div
                v-if="Number(sale?.discount_amount || 0) > 0"
                class="flex justify-between"
              >
                <span>{{ discountLineLabel }}</span>
                <span class="font-semibold">
                  - Rp {{ formatRp(sale.discount_amount) }}
                </span>
              </div>

              <div class="flex justify-between">
                <span>{{ taxLineLabel }}</span>
                <span class="font-semibold">Rp {{ formatRp(taxAmount) }}</span>
              </div>

              <div class="flex justify-between">
                <span>Total</span>
                <span class="font-semibold">
                  Rp {{ formatRp(sale?.grand_total) }}
                </span>
              </div>

              <div class="flex justify-between">
                <span>Paid</span>
                <span>Rp {{ formatRp(sale?.paid_total) }}</span>
              </div>

              <div class="flex justify-between">
                <span>Change</span>
                <span>Rp {{ formatRp(sale?.change_total) }}</span>
              </div>
            </div>

            <div class="my-4 border-t border-dashed border-gray-300"></div>

            <!-- PAYMENT -->
            <div class="text-xs text-gray-800">
              <div class="flex justify-between">
                <span>Payment</span>
                <span class="font-semibold">{{ paymentMethodName }}</span>
              </div>

              <div class="mt-1 flex justify-between">
                <span>Amount</span>
                <span>
                  Rp {{ formatRp(firstPayment?.amount || sale?.paid_total || 0) }}
                </span>
              </div>

              <div
                v-if="firstPayment?.reference"
                class="mt-1 text-[11px] text-gray-500"
              >
                Ref:
                <span class="font-mono">{{ firstPayment.reference }}</span>
              </div>
            </div>

            <!-- FOOTER -->
            <div class="mt-10 mb-2 text-center text-xs text-gray-500">
              ========Thank you========
            </div>
            <div class="text-center text-xs text-gray-500">
              tokokopijaya.com
            </div>
            <div class="text-center text-xs text-gray-500">
              email : &lt;&lt;'keterangan'&gt;&gt;
            </div>
            <div class="text-center text-xs text-gray-500">
              IG / Tiktok : &lt;&lt;'keterangan'&gt;&gt;
            </div>
          </div>
        </div>

        <!-- ACTIONS -->
        <div class="shrink-0 p-4 border-t bg-white flex flex-col gap-2">
          <button
            v-if="sale?.id"
            class="h-12 w-full rounded-2xl bg-gray-900 text-white font-extrabold"
            @click="printAll"
          >
            Print Semua (Receipt + Kitchen + Bar + Table)
          </button>

          <div class="flex gap-2">
            <RouterLink
              v-if="sale?.id"
              :to="{ name: 'receipt-print', params: { id: sale.id } }"
              class="h-12 flex-1 rounded-2xl bg-gray-900 text-white font-extrabold flex items-center justify-center"
            >
              Print Receipt
            </RouterLink>

            <RouterLink
              v-if="sale?.id"
              :to="{ name: 'kitchen-print', params: { id: sale.id } }"
              class="h-12 flex-1 rounded-2xl bg-blue-600 text-white font-extrabold flex items-center justify-center"
            >
              Print Kitchen
            </RouterLink>
          </div>
          <div class="flex gap-2">
            <RouterLink
              v-if="sale?.id"
              :to="{ name: 'bar-print', params: { id: sale.id } }"
              class="h-12 flex-1 rounded-2xl bg-emerald-600 text-white font-extrabold flex items-center justify-center"
            >
              Print Bar
            </RouterLink>

            <RouterLink
              v-if="sale?.id"
              :to="{ name: 'table-print', params: { id: sale.id } }"
              class="h-12 flex-1 rounded-2xl bg-indigo-600 text-white font-extrabold flex items-center justify-center"
            >
              Print Table
            </RouterLink>
          </div>

          <button
            class="h-12 w-full rounded-2xl border font-extrabold"
            @click="newSale"
          >
            New Sale
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useCartStore, formatRp } from '@/stores/cartStore'
import { formatDateTime } from '@/lib/datetime'
import { startPosPrintQueue } from '@/lib/printQueue'
import { usePrinterSettingsStore } from '@/stores/printerSettings'

const receiptNoShort = computed(() => {
  const raw = String(sale.value?.sale_number || sale.value?.invoice_no || '')
  if (!raw) return '-'
  return raw.slice(-8)
})

const receiptNo = computed(() => {
  const raw = String(sale.value?.sale_number || sale.value?.invoice_no || '')
  const m = raw.match(/(\d{3})(?!.*\d)/) // ambil 3 digit terakhir
  return m ? m[1] : '-'
})

const cart = useCartStore()
const printer = usePrinterSettingsStore()
const sale = computed(() => cart.lastReceipt || null)

const logoUrl = '/logo.png'

const firstPayment = computed(() => (sale.value?.payments || [])[0] || null)

const paymentMethodName = computed(() => {
  return sale.value?.payment_method_name || '-'
})

const channelText = computed(() => {
  const ch = String(sale.value?.channel || '').toUpperCase()
  if (!ch) return '-'
  if (ch === 'MIXED') return 'DINE IN + TAKEAWAY'
  return ch.replaceAll('_', ' ')
})

const cashierText = computed(() => {
  return (
    sale.value?.cashier?.name ||
    sale.value?.cashier_name ||
    cart.cashierName ||
    'Nama Kasir'
  )
})

const dateTimeText = computed(() => {
  const tz = sale.value?.outlet?.timezone || 'Asia/Jakarta'
  const raw =
    sale.value?.created_at ||
    sale.value?.paid_at ||
    sale.value?.sale_time ||
    sale.value?.timestamp ||
    null

  try {
    return formatDateTime(raw, { timeZone: tz })
  } catch {
    const d = raw ? new Date(raw) : new Date()
    return d.toLocaleString('id-ID')
  }
})

const discountLineLabel = computed(() => {
  const s = sale.value || {}
  const t = String(s.discount_type || 'NONE').toUpperCase()
  const v = Number(s.discount_value || 0)
  const reason = s.discount_reason ? String(s.discount_reason) : null
  const reasonLabel = reason
    ? ` (${reason.charAt(0).toUpperCase()}${reason.slice(1)})`
    : ''

  if (t === 'PERCENT' && v > 0)
    return `Discount${reasonLabel} ${Math.max(0, Math.min(100, v))}%`
  if (t === 'FIXED' && v > 0)
    return `Discount${reasonLabel}`
  return `Discount${reasonLabel}`
})

const taxLineLabel = computed(() => {
  const s = sale.value || {}
  const name = String(s.tax_name || s.tax_name_snapshot || '').trim() || 'Tax (PB1)'
  const pct = Number(s.tax_percent || s.tax_percent_snapshot || 0)
  if (!pct) return name
  return `${name} (${pct}%)`
})

const taxAmount = computed(() => {
  const s = sale.value || {}
  return Number(s.tax_total || s.tax_amount || 0)
})

function close() {
  cart.closeReceipt()
}

function newSale() {
  cart.resetForNewSale()
}

function printAll() {
  if (!sale.value?.id) return
  startPosPrintQueue(sale.value.id, { from: 'receipt-modal', jobs: printer.enabled_jobs })
}
</script>
