<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 class="text-xl font-semibold text-gray-900">Customer Detail</h1>
        <p class="mt-1 text-sm text-gray-600">
          History pembelian + statistik customer.
        </p>
      </div>

      <div class="flex items-center gap-2">
        <RouterLink
          to="/customers"
          class="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          ← Back
        </RouterLink>
      </div>
    </div>

    <div v-if="banner" class="rounded-lg border p-3 text-sm"
         :class="banner.type === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-green-200 bg-green-50 text-green-700'">
      {{ banner.message }}
    </div>

    <!-- Header card -->
    <div class="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div v-if="loading" class="text-sm text-gray-600">Loading...</div>
      <div v-else class="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <div class="text-lg font-semibold text-gray-900">{{ customer?.name || '-' }}</div>
          <div class="mt-1 text-sm text-gray-600">{{ customer?.phone || '-' }}</div>
          <div class="mt-2 text-xs text-gray-500">Created: {{ fmt(customer?.created_at) }}</div>
        </div>

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div class="rounded-xl border border-gray-200 bg-gray-50 p-4">
            <div class="text-xs font-semibold uppercase tracking-wider text-gray-500">Total orders</div>
            <div class="mt-1 text-lg font-semibold text-gray-900">{{ summary.total_orders }}</div>
          </div>
          <div class="rounded-xl border border-gray-200 bg-gray-50 p-4">
            <div class="text-xs font-semibold uppercase tracking-wider text-gray-500">Total spent</div>
            <div class="mt-1 text-lg font-semibold text-gray-900">{{ idr(summary.total_spent) }}</div>
          </div>
          <div class="rounded-xl border border-gray-200 bg-gray-50 p-4">
            <div class="text-xs font-semibold uppercase tracking-wider text-gray-500">Last visit</div>
            <div class="mt-1 text-sm font-semibold text-gray-900">{{ fmt(summary.last_paid_at) }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- PATCH-CUST-01: Orders by outlet -->
    <div class="rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div class="border-b border-gray-200 px-5 py-4">
        <h3 class="text-sm font-semibold text-gray-900">Orders by outlet</h3>
        <p class="mt-1 text-xs text-gray-500">Jumlah transaksi customer per outlet.</p>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm text-gray-700">
          <thead class="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th class="px-5 py-3">Outlet</th>
              <th class="px-5 py-3">Orders</th>
              <th class="px-5 py-3 text-right">Spent</th>
              <th class="px-5 py-3">Last visit</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="byOutlet.length === 0">
              <td class="px-5 py-4 text-gray-500" colspan="4">No data.</td>
            </tr>
            <tr v-for="o in byOutlet" :key="o.outlet_id" class="border-t">
              <td class="px-5 py-4">
                <div class="font-medium text-gray-900">{{ o.outlet_name || '-' }}</div>
                <div class="text-[11px] text-gray-500 font-mono">{{ o.outlet_id }}</div>
              </td>
              <td class="px-5 py-4">{{ Number(o.total_orders || 0) }}</td>
              <td class="px-5 py-4 text-right">{{ idr(Number(o.total_spent || 0)) }}</td>
              <td class="px-5 py-4 text-xs text-gray-500">{{ fmt(o.last_paid_at) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <!-- Top items -->
      <div class="rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div class="border-b border-gray-200 px-5 py-4">
          <h3 class="text-sm font-semibold text-gray-900">Top items</h3>
          <p class="mt-1 text-xs text-gray-500">Produk/variant yang paling sering dibeli.</p>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm text-gray-700">
            <thead class="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th class="px-5 py-3">Item</th>
                <th class="px-5 py-3">Qty</th>
                <th class="px-5 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="topItems.length === 0">
                <td class="px-5 py-4 text-gray-500" colspan="3">No data.</td>
              </tr>
              <tr v-for="it in topItems" :key="it.product_id + ':' + (it.variant_name_snapshot || '-')" class="border-t">
                <td class="px-5 py-4">
                  <div class="font-medium text-gray-900">{{ it.product_name_snapshot }}</div>
                  <div v-if="it.variant_name_snapshot" class="text-xs text-gray-500">{{ it.variant_name_snapshot }}</div>
                </td>
                <td class="px-5 py-4">{{ Number(it.qty_total || 0) }}</td>
                <td class="px-5 py-4 text-right">{{ idr(Number(it.amount_total || 0)) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Recent sales -->
      <div class="rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div class="border-b border-gray-200 px-5 py-4">
          <h3 class="text-sm font-semibold text-gray-900">Recent sales</h3>
          <p class="mt-1 text-xs text-gray-500">Transaksi terakhir customer.</p>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm text-gray-700">
            <thead class="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th class="px-5 py-3">Sale #</th>
                <th class="px-5 py-3">Channel</th>
                <th class="px-5 py-3">Paid at</th>
                <th class="px-5 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="recentSales.length === 0">
                <td class="px-5 py-4 text-gray-500" colspan="4">No sales.</td>
              </tr>
              <tr v-for="s in recentSales" :key="s.id" class="border-t">
                <td class="px-5 py-4">
                  <RouterLink class="font-medium text-gray-900 hover:underline" :to="`/sales/${s.id}`">
                    {{ s.sale_number }}
                  </RouterLink>
                </td>
                <td class="px-5 py-4">
                  <span class="inline-flex items-center rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5 text-[10px] font-extrabold text-gray-700">
                    {{ s.channel }}
                  </span>
                </td>
                <td class="px-5 py-4 text-xs text-gray-500">{{ fmt(s.paid_at || s.created_at) }}</td>
                <td class="px-5 py-4 text-right">{{ idr(Number(s.grand_total || 0)) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { api, extractApiError } from '../lib/api'
import { formatDateTime } from '../lib/datetime'

const route = useRoute()
const id = String(route.params.id || '')

const loading = ref(false)
const banner = ref(null)

const customer = ref(null)
const summary = reactive({ total_orders: 0, total_spent: 0, last_paid_at: null })
const topItems = ref([])
const recentSales = ref([])
const byOutlet = ref([])

function fmt(v) {
  return formatDateTime(v)
}

function idr(n) {
  const x = Number(n || 0)
  return new Intl.NumberFormat('id-ID').format(x)
}

async function fetchAll() {
  loading.value = true
  banner.value = null
  try {
    const [cRes, sRes] = await Promise.all([
      api.get(`/customers/${id}`),
      api.get(`/customers/${id}/stats`),
    ])

    customer.value = cRes?.data?.data || cRes?.data || null

    const payload = sRes?.data?.data || sRes?.data || {}
    const sum = payload?.summary || {}
    summary.total_orders = Number(sum.total_orders || 0)
    summary.total_spent = Number(sum.total_spent || 0)
    summary.last_paid_at = sum.last_paid_at || null
    topItems.value = Array.isArray(payload?.top_items) ? payload.top_items : []
    recentSales.value = Array.isArray(payload?.recent_sales) ? payload.recent_sales : []
    byOutlet.value = Array.isArray(payload?.by_outlet) ? payload.by_outlet : []
  } catch (err) {
    const e = extractApiError(err)
    banner.value = { type: 'error', message: e.message || 'Failed to load customer.' }
  } finally {
    loading.value = false
  }
}

onMounted(fetchAll)
</script>
