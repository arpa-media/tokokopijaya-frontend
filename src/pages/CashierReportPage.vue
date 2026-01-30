<template>
  <div class="h-full overflow-y-auto overscroll-contain bg-gray-100">
    <div class="min-h-full pb-[calc(4rem+env(safe-area-inset-bottom))]">
      <div class="mx-auto w-full max-w-5xl px-3 py-4 sm:px-4 sm:py-5 lg:px-6">
        <div class="space-y-4">

          <!-- Header -->
          <div class="rounded-xl border border-gray-200 bg-white overflow-hidden">
            <div class="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
              <div>
                <div class="text-base font-extrabold tracking-tight text-gray-900">Cashier Report</div>
                <div class="text-xs text-gray-500">Ringkasan transaksi cashier per hari (scope outlet).</div>
              </div>

              <RouterLink
                :to="{ name: 'sales' }"
                class="h-11 inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white px-4
                       text-sm font-extrabold text-gray-800 hover:bg-gray-50 active:scale-[0.99]"
              >
                Back to Sales
              </RouterLink>
            </div>

            <div class="p-4">
              <div class="grid grid-cols-1 gap-3 md:grid-cols-4">
                <div>
                  <label class="text-xs font-extrabold text-gray-600">Date</label>
                  <input v-model="filters.date" type="date" class="mt-1 h-11 w-full rounded-lg border px-3" />
                </div>

                <div class="md:col-span-3 flex items-end gap-2">
                  <button class="h-11 rounded-lg bg-blue-600 px-4 text-sm font-extrabold text-white" @click="load">
                    Load
                  </button>
                  <button class="h-11 rounded-lg border px-4 text-sm font-extrabold" @click="setToday">
                    Today
                  </button>
                </div>
              </div>

              <div
                v-if="banner"
                class="mt-3 rounded-lg border p-3 text-sm"
                :class="banner.type === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-green-200 bg-green-50 text-green-700'"
              >
                {{ banner.message }}
              </div>
            </div>
          </div>

          <!-- List -->
          <div class="rounded-xl border border-gray-200 bg-white overflow-hidden">
            <div class="px-4 py-3 border-b bg-gray-50">
              <div class="text-xs font-extrabold text-gray-600">Cashiers with transactions</div>
            </div>

            <div class="p-4">
              <div v-if="loading" class="text-sm text-gray-600">Loading...</div>
              <div v-else-if="items.length === 0" class="text-sm text-gray-500">No transactions for selected date.</div>

              <div v-else class="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div v-for="c in items" :key="c.cashier_id" class="rounded-xl border border-gray-200 bg-white p-4">
                  <div class="flex items-start justify-between gap-3">
                    <div class="min-w-0">
                      <div class="text-sm font-extrabold text-gray-900 break-words">{{ c.cashier_name }}</div>
                      <div class="mt-1 text-xs text-gray-500 font-mono">{{ c.cashier_id }}</div>
                    </div>
                    <div class="text-right">
                      <div class="text-xs text-gray-500">Transactions</div>
                      <div class="text-lg font-extrabold text-gray-900">{{ c.transaction_count }}</div>
                    </div>
                  </div>

                  <div class="mt-3 flex items-center justify-between">
                    <div>
                      <div class="text-xs text-gray-500">Grand total</div>
                      <div class="text-sm font-extrabold text-gray-900">Rp {{ money(c.grand_total) }}</div>
                    </div>

                    <RouterLink
                      class="h-10 inline-flex items-center justify-center rounded-lg bg-gray-900 px-4 text-xs font-extrabold text-white hover:bg-gray-800"
                      :to="{ name: 'cashier-report-print', params: { cashierId: c.cashier_id }, query: { date: filters.date } }"
                    >
                      Print
                    </RouterLink>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { api, extractApiError } from '../lib/api'

const loading = ref(false)
const banner = ref(null)
const items = ref([])

const filters = reactive({
  date: '',
})

function todayIso() {
  // local timezone date
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function setToday() {
  filters.date = todayIso()
  load()
}

function money(n) {
  return Number(n || 0).toLocaleString('id-ID')
}

async function load() {
  loading.value = true
  banner.value = null
  try {
    const res = await api.get('/reports/cashier-report/cashiers', {
      params: { date: filters.date || undefined },
    })
    const payload = res?.data?.data || {}
    items.value = payload.items || []
  } catch (err) {
    const e = extractApiError(err)
    banner.value = { type: 'error', message: e.message || 'Failed to load cashier report.' }
    items.value = []
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  filters.date = todayIso()
  load()
})
</script>
