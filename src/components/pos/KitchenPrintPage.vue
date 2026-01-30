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
      <div class="text-center">
        <div class="text-lg font-semibold text-gray-900">
          {{ sale?.outlet?.name || 'SIMPLE POS' }}
        </div>
        <div class="mt-1 text-xs text-gray-500">Kitchen</div>
      </div>

      <div class="mt-4 text-xs text-gray-700">
        <div class="flex justify-between">
          <span>Sale #</span>
          <span class="font-mono">{{ sale.sale_number || sale.invoice_no || '-' }}</span>
        </div>

        <div class="mt-1 flex justify-between">
          <span>Date</span>
          <span>{{ formatDateTime(sale.created_at, { timeZone: sale?.outlet?.timezone || 'Asia/Jakarta' }) }}</span>
        </div>

        <div v-if="sale.cashier?.name" class="mt-1 flex justify-between">
          <span>Cashier</span>
          <span class="font-semibold">{{ sale.cashier.name }}</span>
        </div>

        <div class="mt-1 flex justify-between">
          <span>No Antrian</span>
          <span class="font-semibold">{{ sale.queue_no || '-' }}</span>
        </div>

        <div v-if="sale.bill_name" class="mt-1 flex justify-between">
          <span>Customer</span>
          <span class="font-semibold">{{ sale.bill_name }}</span>
        </div>
      </div>

      <!-- ✅ Channel label pindah ke atas (style sama seperti Receipt) -->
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
                class="ml-1 inline-flex items-center rounded border border-gray-300 bg-white px-1.5 py-0.5 text-[10px] font-extrabold text-gray-900"
              >
                TAKEAWAY
              </span>
            </div>
            <div v-if="it.variant_name" class="text-[11px] text-gray-500">{{ it.variant_name }}</div>

            <div v-if="itemNote(it)" class="mt-1 text-[11px] text-gray-600 whitespace-pre-line">
              Note: {{ itemNote(it) }}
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

function itemNote(it) {
  const n = it?.note ?? it?.notes ?? it?.remark ?? it?.remarks ?? null
  return n ? String(n).trim() : ''
}

const channelText = computed(() => {
  const ch = String(sale.value?.channel || '').toUpperCase()
  if (!ch) return '-'
  if (ch === 'MIXED') return 'DINE IN + TAKEAWAY'
  return ch.replaceAll('_', ' ')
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
