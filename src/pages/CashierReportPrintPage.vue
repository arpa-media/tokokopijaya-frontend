<template>
  <div class="mx-auto w-full max-w-md">
    <div class="no-print mb-4 flex items-center justify-between">
      <RouterLink
        :to="{ name: 'cashier-report' }"
        class="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
      >
        Back
      </RouterLink>

      <button
        class="rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white hover:bg-gray-800"
        @click="printNow"
      >
        Print
      </button>
    </div>

    <div
      v-if="banner"
      class="no-print mb-4 rounded-lg border p-3 text-sm"
      :class="banner.type === 'error'
        ? 'border-red-200 bg-red-50 text-red-700'
        : 'border-green-200 bg-green-50 text-green-700'"
    >
      {{ banner.message }}
    </div>

    <div class="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm print:border-0 print:shadow-none print:p-0">
      <!-- Header -->
      <div class="text-center">
        <div class="text-lg font-extrabold text-gray-900">CASHIER REPORT</div>
        <div class="mt-1 text-sm font-semibold text-gray-700">{{ cashier?.name || '-' }}</div>
        <div class="mt-1 text-xs text-gray-500">Date: {{ dateText }}</div>
      </div>

      <div class="my-4 border-t border-dashed border-gray-300"></div>

      <div class="text-xs text-gray-700 space-y-1">
        <div class="flex justify-between">
          <span>Total transactions</span>
          <span class="font-extrabold">{{ summary.transaction_count }}</span>
        </div>
        <div class="flex justify-between">
          <span>Grand total</span>
          <span class="font-extrabold">Rp {{ money(summary.grand_total) }}</span>
        </div>
      </div>

      <div class="my-4 border-t border-dashed border-gray-300"></div>

      <!-- Sales list (combined receipt style) -->
      <div v-if="sales.length === 0" class="text-sm text-gray-500">
        No sales.
      </div>

      <div v-else class="space-y-6">
        <div v-for="(s, idx) in sales" :key="s.id || idx" class="sale-block">
          <div class="flex justify-between items-start text-xs text-gray-700">
            <div>
              <div class="font-extrabold text-gray-900">Sale # {{ s.sale_number }}</div>
              <div class="mt-1">
                <span class="inline-flex items-center rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5 text-[10px] font-extrabold text-gray-700">
                  {{ s.channel }}
                </span>
              </div>
            </div>
            <div class="text-right text-[11px] text-gray-500 font-mono">{{ s.paid_at || s.created_at }}</div>
          </div>

          <div class="mt-3 space-y-2 text-xs text-gray-800">
            <div v-for="(it, i2) in (s.items || [])" :key="it.id || i2" class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <div class="font-medium text-gray-900">
                  {{ it.product_name }}
                  <span v-if="String(it.channel||'').toUpperCase()==='TAKEAWAY'" class="ml-1 text-[10px] text-black font-semibold">TAKEAWAY</span>
                </div>
                <div v-if="variantAndNote(it)" class="text-[11px] text-gray-500 break-words whitespace-normal leading-snug">
                  {{ variantAndNote(it) }}
                </div>
                <div class="text-[11px] text-gray-600">
                  {{ it.qty }} x Rp {{ money(it.unit_price) }}
                </div>
              </div>
              <div class="shrink-0 font-semibold text-gray-900">
                Rp {{ money(it.line_total) }}
              </div>
            </div>
          </div>

          <div class="my-3 border-t border-dashed border-gray-300"></div>

          <div class="space-y-1 text-xs text-gray-800">
            <div class="flex justify-between">
              <span>Total</span>
              <span class="font-extrabold">Rp {{ money(s.grand_total) }}</span>
            </div>
            <div class="flex justify-between">
              <span>Paid</span>
              <span>Rp {{ money(s.paid_total) }}</span>
            </div>
            <div class="flex justify-between">
              <span>Change</span>
              <span>Rp {{ money(s.change_total) }}</span>
            </div>
          </div>

          <div class="mt-3 text-xs text-gray-800" v-if="(s.payments || []).length">
            <div class="flex justify-between">
              <span>Payment</span>
              <span class="font-semibold">{{ paymentLabel(s) }}</span>
            </div>
          </div>

          <div class="mt-4 border-t border-dashed border-gray-300"></div>
        </div>
      </div>

      <div class="mt-8 text-center text-xs text-gray-500">======== End Report ========</div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { api, extractApiError } from '../lib/api'

const route = useRoute()
const cashierId = computed(() => String(route.params.cashierId || ''))
const dateText = computed(() => String(route.query?.date || ''))

const banner = ref(null)
const cashier = ref(null)
const summary = ref({ transaction_count: 0, grand_total: 0 })
const sales = ref([])

function money(n) {
  return Number(n || 0).toLocaleString('id-ID')
}

function note(it) {
  const n = it?.note ?? it?.notes ?? ''
  return String(n || '').trim()
}

function variantAndNote(it) {
  const v = String(it?.variant_name || '').trim()
  const n = note(it)
  if (v && n) return `${v} • ${n}`
  return v || n || ''
}

function paymentLabel(s) {
  const p0 = (s.payments || [])[0]
  if (!p0) return s.payment_method_name || '-'
  return p0.payment_method_name || s.payment_method_name || '-'
}

function printNow() {
  window.print()
}

async function load() {
  banner.value = null
  try {
    const res = await api.get(`/reports/cashier-report/${encodeURIComponent(cashierId.value)}`, {
      params: { date: dateText.value || undefined },
    })
    const payload = res?.data?.data || {}
    cashier.value = payload.cashier || null
    summary.value = payload.summary || { transaction_count: 0, grand_total: 0 }
    sales.value = payload.sales || []
  } catch (err) {
    const e = extractApiError(err)
    banner.value = { type: 'error', message: e.message || 'Failed to load report.' }
    cashier.value = null
    summary.value = { transaction_count: 0, grand_total: 0 }
    sales.value = []
  }
}

onMounted(async () => {
  await load()
  setTimeout(() => window.print(), 250)
})
</script>

<style scoped>
@media print {
  .no-print {
    display: none !important;
  }
  body {
    background: white !important;
  }
}
</style>
