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
        <div class="text-lg font-semibold text-gray-900">TABLE</div>
        <div class="mt-1 text-xs text-gray-500">{{ customerName }}</div>
      </div>

      <div class="my-4 border-t border-dashed border-gray-300"></div>

      <div class="space-y-3">
        <div v-if="lines.length === 0" class="text-sm text-gray-500">
          Tidak ada item makanan.
        </div>

        <div v-for="(l, idx) in lines" :key="idx" class="text-sm">
          <div class="flex justify-between font-bold text-gray-900">
            <div class="min-w-0">
              {{ l.product_name }}
              <span
                v-if="String(l.channel || '').toUpperCase() === 'TAKEAWAY'"
                class="ml-1 inline-flex items-center rounded border border-gray-300 bg-white px-1.5 py-0.5 text-[10px] font-extrabold text-gray-900"
              >
                TAKEAWAY
              </span>
              <div v-if="l.variant_name" class="text-[11px] text-gray-500">{{ l.variant_name }}</div>
            </div>
            <div class="shrink-0">x{{ l.qty }}</div>
          </div>
          <div v-if="l.note" class="mt-1 text-[11px] text-gray-600 whitespace-pre-line">Note: {{ l.note }}</div>
        </div>
      </div>

      <div class="mt-6 text-center text-xs text-gray-500">Thank you</div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { api, extractApiError } from '@/lib/api'

const route = useRoute()
const id = computed(() => String(route.params.id || ''))

const banner = ref(null)
const sale = ref(null)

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

const customerName = computed(() => sale.value?.bill_name || sale.value?.customer_name || '-')

function explodePerQty(items) {
  const out = []
  for (const it of (items || [])) {
    const qty = Math.max(1, Number(it.qty || 1))
    for (let i = 0; i < qty; i++) {
      out.push({
        product_name: it.product_name || it.name || '-',
        variant_name: it.variant_name || '',
        channel: it.channel || sale.value?.channel || '',
        note: it.note || '',
        qty: 1,
        category_kind: it.category_kind || it.category_kind_snapshot || it.category_kind_snapshot || it.category_kind
      })
    }
  }
  return out
}

const lines = computed(() => {
  const items = sale.value?.items || []
  const exploded = explodePerQty(items)
  return exploded.filter((x) => String(x.category_kind || '').toUpperCase() === 'FOOD')
})

async function load() {
  try {
    const res = await api.get(`/sales/${encodeURIComponent(id.value)}`)
    sale.value = res?.data?.data || res?.data || null
  } catch (err) {
    const e = extractApiError(err)
    setBanner('error', e.message)
  }
}

function printNow() {
  window.print()
}

onMounted(async () => {
  await load()
  setTimeout(() => window.print(), 300)
})
</script>
