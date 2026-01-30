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

    <div v-if="slips.length === 0" class="text-sm text-gray-500">
      Tidak ada item minuman.
    </div>

    <!--
      PATCH-PRINT-03:
      BAR PRINT digenerate per produk (per qty), khusus item category DRINK.
      Setiap slip: header LOGO -> TOKO KOPI JAYA -> item name + variant + notes.
    -->
    <div
      v-for="(s, i) in slips"
      :key="`${s.id || s.product_id || s.product_name}-${i}`"
      class="print-slip rounded-2xl border border-gray-200 bg-white p-6 shadow-sm print:border-0 print:shadow-none print:p-0"
    >
      <!-- Header -->
      <div class="text-center">
        <img
          :src="logoUrl"
          alt="TOKO KOPI JAYA"
          class="mx-auto h-12 w-auto object-contain"
        />
        <div class="mt-2 text-sm font-extrabold tracking-wide text-gray-900">
          TOKO KOPI JAYA
        </div>
      </div>

      <div class="my-4 border-t border-dashed border-gray-300"></div>

      <!-- Item -->
      <div class="text-left">
        <div class="text-lg font-extrabold text-gray-900 break-words whitespace-normal leading-tight">
          {{ s.product_name || '-' }}
        </div>

        <div
          v-if="variantAndNote(s)"
          class="mt-1 text-sm text-gray-600 break-words whitespace-normal leading-snug"
        >
          {{ variantAndNote(s) }}
        </div>
      </div>

      <div class="mt-4 border-t border-dashed border-gray-300"></div>

      <!-- Optional: show qty marker (always 1 because per slip) -->
      <div class="mt-2 text-xs text-gray-500">
        Qty: 1
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { api, extractApiError } from '../lib/api'
import logoUrl from '../assets/Logo.png'

const route = useRoute()
const sale = ref(null)
const banner = ref(null)

const backTo = computed(() => {
  const id = String(route.params.id || '')
  const from = String(route.query?.from || '')
  if (from === 'sale') return { name: 'sale-detail', params: { id } }
  if (from === 'cashier-sale') return { name: 'cashier-sale-detail', params: { id } }
  return { name: 'cashier-pos' }
})

function itemNote(it) {
  const n = it?.note ?? it?.notes ?? it?.remark ?? it?.remarks ?? ''
  return String(n || '').trim()
}

function variantAndNote(it) {
  const v = String(it?.variant_name || '').trim()
  const n = itemNote(it)
  if (v && n) return `${v} • ${n}`
  return v || n || ''
}

const slips = computed(() => {
  const items = Array.isArray(sale.value?.items) ? sale.value.items : []
  const drinkItems = items.filter((it) => {
    const k = String(it.category_kind || it.category_kind_snapshot || '').toUpperCase()
    return k === 'DRINK'
  })

  // Per qty => 1 slip per cup
  const out = []
  for (const it of drinkItems) {
    const qty = Math.max(1, Number(it.qty || 1))
    for (let i = 0; i < qty; i++) {
      out.push({ ...it, qty: 1 })
    }
  }
  return out
})

function printNow() {
  window.print()
}

async function load() {
  banner.value = null
  try {
    const id = String(route.params.id || '')
    const res = await api.get(`/sales/${encodeURIComponent(id)}`)
    sale.value = res?.data?.data || null
  } catch (err) {
    const e = extractApiError(err)
    banner.value = { type: 'error', message: e.message }
  }
}

onMounted(async () => {
  await load()
  // auto print for kiosk
  setTimeout(() => window.print(), 250)
})
</script>

<style scoped>
@media print {
  .no-print {
    display: none !important;
  }

  /* 1 slip per page (per product) */
  .print-slip {
    /* PATCH-PRINT-04: BAR print layout 1:1 (square) */
    width: 80mm;
    height: 80mm;
    padding: 6mm;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    break-after: page;
    page-break-after: always;
  }

  .print-slip:last-child {
    break-after: auto;
    page-break-after: auto;
  }

  body {
    background: white !important;
  }
}

/* Screen preview also square-ish */
.print-slip {
  aspect-ratio: 1 / 1;
}
</style>
