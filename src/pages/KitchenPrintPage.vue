<template>
  <div class="mx-auto w-full max-w-md">
    <div class="no-print mb-4 flex items-center justify-between">
      <RouterLink
        :to="backTo"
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
      <!-- PATCH-PRINT-01: KITCHEN -> NEW ORDER + Queue # -->
      <div class="text-center">
        <div class="text-xl font-extrabold text-gray-900 tracking-tight">
          NEW ORDER
        </div>
        <div class="mt-1 text-sm font-extrabold text-gray-800">
          Queue # {{ queueDisplay }}
        </div>
      </div>

      <div class="mt-4 text-xs text-gray-700">
        <!-- PATCH-PRINT-01: remove Receipt # row; Date row becomes Sale# ------ Date -->
        <div class="flex justify-between">
          <span class="font-semibold">Sale # {{ saleNumberShort }}</span>
          <span>{{ formatDateTime(sale.created_at, { timeZone: sale?.outlet?.timezone || 'Asia/Jakarta' }) }}</span>
        </div>

        <div v-if="cashierName" class="mt-1 flex justify-between">
          <span>Cashier</span>
          <span class="font-semibold">{{ cashierName }}</span>
        </div>

        <!-- PATCH-PRINT-01: remove queue row -->

        <div v-if="sale.bill_name" class="mt-1 flex justify-between">
          <span>Customer</span>
          <span class="font-semibold">{{ sale.bill_name }}</span>
        </div>
      </div>

      <!-- Channel label (keep, same as receipt style) -->
      <div class="relative my-4 flex justify-center">
        <div class="absolute inset-0 flex items-center" aria-hidden="true">
          <div class="w-full border-t border-dashed border-gray-300"></div>
        </div>

        <div class="relative bg-white px-3 text-xs font-extrabold text-gray-500">
          {{ channelText }}
        </div>
      </div>

      <div class="space-y-3 text-xs text-gray-800">
        <div
          v-for="(it, idx) in (sale.items || [])"
          :key="it.id || idx"
          class="flex items-start justify-between gap-3"
        >
          <div class="min-w-0">
            <div class="font-extrabold text-gray-900">
              {{ it.product_name || it.name || '-' }}
              <span
                v-if="String(it.channel || '').toUpperCase() === 'TAKEAWAY'"
                class="ml-1 text-[10px] font-semibold text-black"
              >
                TAKEAWAY
              </span>
            </div>

            <!-- PATCH-PRINT-01: notes next to variant (if any) -->
            <div
              v-if="variantAndNote(it)"
              class="text-[11px] text-gray-500 break-words whitespace-normal leading-snug"
            >
              {{ variantAndNote(it) }}
            </div>
          </div>

          <div class="shrink-0 text-right">
            <div class="text-lg font-extrabold leading-none">x{{ it.qty }}</div>
          </div>
        </div>
      </div>

      <div class="mt-6 text-center text-xs text-gray-500">Thank you</div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { api, extractApiError } from '../lib/api'
import { formatDateTime } from '../lib/datetime'

const route = useRoute()
const id = computed(() => String(route.params.id || ''))

const banner = ref(null)
const sale = ref({ items: [] })

const backTo = computed(() => {
  const from = String(route.query?.from || '')
  if (from === 'sale' && sale.value?.id) return { name: 'sale-detail', params: { id: sale.value.id } }
  return { name: 'cashier-pos' }
})

function setBanner(type, message) {
  banner.value = { type, message }
  window.clearTimeout(setBanner._t)
  setBanner._t = window.setTimeout(() => (banner.value = null), 2500)
}

const cashierName = computed(() => {
  return (
    sale.value?.cashier?.name ||
    sale.value?.cashier_name ||
    sale.value?.cashierName ||
    ''
  )
})

const saleNumberShort = computed(() => {
  const raw = String(sale.value?.sale_number || sale.value?.invoice_no || '')
  if (!raw) return '-'
  // keep short-ish on kitchen slip
  return raw.slice(-8)
})

const receiptNo3 = computed(() => {
  const raw = String(sale.value?.sale_number || sale.value?.invoice_no || '')
  const m = raw.match(/(\d{3})(?!.*\d)/) // ambil 3 digit terakhir
  return m ? m[1] : '-'
})

const queueDisplay = computed(() => {
  // spec: Queue # {No Antrian / 3 digit terakhir Sale#}
  const q = sale.value?.queue_no ?? sale.value?.queueNo ?? ''
  return q ? String(q) : receiptNo3.value
})

function itemNote(it) {
  const n = it?.note ?? it?.notes ?? it?.remark ?? it?.remarks ?? null
  return n ? String(n).trim() : ''
}

function variantAndNote(it) {
  const v = it?.variant_name ? String(it.variant_name).trim() : ''
  const n = itemNote(it)
  if (v && n) return `${v} • ${n}`
  return v || n || ''
}

const channelText = computed(() => {
  const ch = String(sale.value?.channel || '').toUpperCase()
  return ch ? ch.replaceAll('_', ' ') : '-'
})

async function load() {
  try {
    const res = await api.get(`/sales/${id.value}`)
    sale.value = res?.data?.data || {}
  } catch (err) {
    const e = extractApiError(err)
    setBanner('error', e.message)
  }
}

function printNow() {
  window.print()
}

onMounted(load)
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
