<template>
  <div v-if="cart.ui.bills.open" class="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
    <div class="w-full max-w-lg rounded-2xl bg-white shadow-xl">
      <div class="flex items-center justify-between border-b border-gray-100 px-5 py-4">
        <div>
          <div class="text-base font-semibold text-gray-900">Open Bill</div>
          <div class="text-xs text-gray-500">Saved bills (belum dibayar)</div>
        </div>

        <button
          class="rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
          @click="cart.closeBillsModal()"
        >
          Close
        </button>
      </div>

      <div class="max-h-[70vh] overflow-auto p-5">
        <div v-if="!bills.length" class="rounded-xl border border-dashed border-gray-200 p-6 text-center">
          <div class="text-sm font-medium text-gray-900">Belum ada Save Bill</div>
          <div class="mt-1 text-xs text-gray-500">Klik <b>Save Bill</b> untuk menyimpan transaksi yang belum dibayar.</div>
        </div>

        <div v-else class="space-y-3">
          <div
            v-for="b in bills"
            :key="b.id"
            class="rounded-xl border border-gray-200 bg-white p-4"
          >
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <div class="truncate text-sm font-semibold text-gray-900">
                  {{ b.bill_name || 'GUEST' }}
                  <span class="ml-2 rounded-md bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-700">
                    {{ (b.channel || 'DINE_IN').replaceAll('_',' ') }}
                  </span>
                </div>
                <div class="mt-1 text-xs text-gray-500">
                  Items: {{ (b.items || []).reduce((s,it)=>s+Number(it.qty||0),0) }} · Total: Rp {{ formatRp(b.total || calcTotal(b)) }}
                </div>
                <div class="mt-1 text-[11px] text-gray-400">
                  {{ shortDate(b.updated_at || b.created_at) }} · ID: {{ String(b.id).slice(-8) }}
                </div>
              </div>

              <div class="shrink-0 flex items-center gap-2">
                <button
                  class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                  @click="open(b.id)"
                >
                  Open
                </button>
                <button
                  class="rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                  @click="remove(b.id)"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="border-t border-gray-100 p-4">
        <div class="text-[11px] text-gray-500">
          Catatan: Item yang sudah masuk Save Bill <b>tidak bisa dihapus</b>. Kamu masih bisa menambahkan item baru.
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useCartStore, formatRp } from '@/stores/cartStore'

const cart = useCartStore()

const bills = computed(() => {
  const list = Array.isArray(cart.savedBills) ? cart.savedBills : []
  return list
})

function shortDate(iso) {
  if (!iso) return '-'
  try {
    const d = new Date(iso)
    return d.toLocaleString('id-ID')
  } catch {
    return String(iso)
  }
}

function calcTotal(b) {
  const items = Array.isArray(b?.items) ? b.items : []
  const sub = items.reduce((s, it) => s + Number(it.line_total || 0), 0)
  const disc = b?.discount || { type: 'NONE', value: 0 }
  let discAmt = 0
  if (String(disc.type || 'NONE').toUpperCase() === 'PERCENT') discAmt = Math.floor((sub * Math.max(0, Math.min(100, Number(disc.value || 0)))) / 100)
  else if (String(disc.type || 'NONE').toUpperCase() === 'FIXED') discAmt = Math.max(0, Math.min(sub, Number(disc.value || 0)))
  const taxable = Math.max(0, sub - discAmt)
  const pct = Number(b?.tax_percent || b?.tax?.percent || 0)
  const tax = Math.floor((taxable * Math.max(0, pct)) / 100)
  return Math.max(0, sub - discAmt + tax)
}

function open(id) {
  cart.openBill(id)
}

function remove(id) {
  cart.removeSavedBill(id)
}

onMounted(() => {
  cart.loadSavedBills()
})
</script>
