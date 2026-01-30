<template>
  <!-- Sales ONLY scroll (whole page) -->
  <div class="h-full overflow-y-auto overscroll-contain bg-gray-100">
    <div class="min-h-full pb-[calc(4rem+env(safe-area-inset-bottom))]">
      <div class="mx-auto w-full max-w-7xl px-3 py-4 sm:px-4 sm:py-5 lg:px-6">
        <div class="space-y-4">

          <!-- Top bar -->
          <div class="rounded-xl border border-gray-200 bg-white overflow-hidden">
            <div class="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
              <div>
                <div class="text-base font-extrabold tracking-tight text-gray-900">Sales</div>
                <div class="text-xs text-gray-500">Riwayat transaksi dan akses receipt.</div>
              </div>

              <!-- PATCH-REPORT-02: Cashier Report lives in POS Sales menu -->
              <div v-if="isCashier" class="flex items-center gap-2">
                <RouterLink
                  v-if="canCashierReport"
                  :to="{ name: 'cashier-cashier-report' }"
                  class="h-11 inline-flex items-center justify-center rounded-lg bg-gray-900 px-4
                         text-sm font-extrabold text-white hover:bg-gray-800 active:scale-[0.99]"
                >
                  Cashier Report
                </RouterLink>

                <RouterLink
                  :to="{ name: 'cashier-pos' }"
                  class="h-11 inline-flex items-center justify-center rounded-lg bg-blue-600 px-4
                         text-sm font-extrabold text-white hover:bg-blue-700 active:scale-[0.99]"
                >
                  Open POS
                </RouterLink>
              </div>
            </div>

            <!-- Filters -->
            <div class="p-4">
              <div class="grid grid-cols-1 gap-3 md:grid-cols-6">
                <div class="md:col-span-2">
                  <label class="text-xs font-extrabold text-gray-600">Search sale number</label>
                  <input
                    v-model.trim="filters.q"
                    class="mt-1 h-11 w-full rounded-lg border px-3 text-sm font-semibold"
                    placeholder="S2026..."
                    @keyup.enter="applyFilters"
                  />
                </div>

                <div>
                  <label class="text-xs font-extrabold text-gray-600">Channel</label>
                  <select v-model="filters.channel" class="mt-1 h-11 w-full rounded-lg border px-3 text-sm font-semibold">
                    <option value="">All</option>
                    <option v-for="ch in SALES_CHANNELS" :key="ch.key" :value="ch.key">
                      {{ ch.label }}
                    </option>
                  </select>
                </div>

                <div>
                  <label class="text-xs font-extrabold text-gray-600">Date from</label>
                  <input v-model="filters.date_from" type="date" class="mt-1 h-11 w-full rounded-lg border px-3" />
                </div>

                <div>
                  <label class="text-xs font-extrabold text-gray-600">Date to</label>
                  <input v-model="filters.date_to" type="date" class="mt-1 h-11 w-full rounded-lg border px-3" />
                </div>

                <div>
                  <label class="text-xs font-extrabold text-gray-600">Sort</label>
                  <select v-model="filters.sort" class="mt-1 h-11 w-full rounded-lg border px-3 text-sm font-semibold">
                    <option value="created_at">Created</option>
                    <option value="sale_number">Sale number</option>
                    <option value="grand_total">Grand total</option>
                  </select>
                </div>
              </div>

              <div class="mt-3 flex items-center justify-between">
                <div class="flex gap-2">
                  <button
                    class="h-11 rounded-lg bg-blue-600 px-4 text-sm font-extrabold text-white"
                    @click="applyFilters"
                  >
                    Apply
                  </button>
                  <button
                    class="h-11 rounded-lg border px-4 text-sm font-extrabold"
                    @click="resetFilters"
                  >
                    Reset
                  </button>
                </div>

                <div class="flex items-center gap-2">
                  <span class="text-xs font-extrabold text-gray-600">Per page</span>
                  <select v-model.number="filters.per_page" class="h-10 rounded-lg border px-3" @change="applyFilters">
                    <option :value="5">5</option>
                    <option :value="10">10</option>
                    <option :value="15">15</option>
                    <option :value="25">25</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <!-- TABLE -->
          <div class="rounded-xl border bg-white overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full text-sm">
                <thead class="border-b text-[11px] uppercase text-gray-500">
                  <tr>
                    <th class="px-4 py-3 font-extrabold">Sale #</th>
                    <th class="px-4 py-3 font-extrabold">Channel</th>
                    <th class="px-4 py-3 font-extrabold">Total</th>
                    <th class="px-4 py-3 font-extrabold">Paid</th>
                    <th class="px-4 py-3 font-extrabold">Created</th>
                    <th class="px-4 py-3 font-extrabold text-right">Actions</th>
                  </tr>
                </thead>

                <tbody class="divide-y">
                  <tr v-for="s in items" :key="s.id" class="hover:bg-blue-50/50">
                    <td class="px-4 py-3 font-mono text-xs">
                      <RouterLink
                        class="hover:underline"
                        :to="isCashier
                          ? { name: 'cashier-sale-detail', params: { id: s.id } }
                          : { name: 'sale-detail', params: { id: s.id } }"
                      >
                        {{ s.sale_number }}
                      </RouterLink>
                    </td>

                    <td class="px-4 py-3 font-semibold">{{ s.channel }}</td>
                    <td class="px-4 py-3 font-extrabold">Rp {{ money(s.grand_total) }}</td>
                    <td class="px-4 py-3">Rp {{ money(s.paid_total) }}</td>
                    <td class="px-4 py-3 text-xs text-gray-500">{{ fmtDate(s.created_at) }}</td>

                    <td class="px-4 py-3">
                      <div class="flex justify-end gap-2">
                        <!-- Cashier -->
                        <template v-if="isCashier">
                          <RouterLink class="btn" :to="{ name: 'receipt-print', params: { id: s.id }, query: { from: 'cashier-sale' } }">Print</RouterLink>
                          <RouterLink class="btn" :to="{ name: 'kitchen-print', params: { id: s.id }, query: { from: 'cashier-sale' } }">Kitchen</RouterLink>
                          <RouterLink class="btn" :to="{ name: 'bar-print', params: { id: s.id }, query: { from: 'cashier-sale' } }">Bar</RouterLink>
                          <RouterLink class="btn" :to="{ name: 'table-print', params: { id: s.id }, query: { from: 'cashier-sale' } }">Table</RouterLink>
                        </template>

                        <!-- Admin -->
                        <template v-else>
                          <RouterLink class="btn" :to="{ name: 'sale-detail', params: { id: s.id } }">Receipt</RouterLink>
                          <RouterLink class="btn" :to="{ name: 'receipt-print', params: { id: s.id } }">Print</RouterLink>
                          <button
                            v-if="isCancelRequested(s)"
                            class="btn btn-danger"
                            @click="openCancelConfirm(s)"
                          >
                            Cancel Bill
                          </button>
                        </template>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Pagination -->
            <div class="flex justify-between items-center border-t bg-gray-50 px-4 py-3">
              <div class="text-xs font-semibold text-gray-600">
                Page {{ pagination.current_page }} / {{ pagination.last_page }} — Total {{ pagination.total }}
              </div>

              <div class="flex gap-2">
                <button class="btn" :disabled="pagination.current_page <= 1" @click="goPage(pagination.current_page - 1)">
                  Prev
                </button>
                <button class="btn" :disabled="pagination.current_page >= pagination.last_page" @click="goPage(pagination.current_page + 1)">
                  Next
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  </div>
  <!-- Cancel confirm (Admin only) -->
  <div v-if="cancelConfirm.open" class="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
    <div class="w-full max-w-lg rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div class="flex items-center justify-between border-b border-gray-200 px-5 py-4">
        <h3 class="text-sm font-semibold text-gray-900">Konfirmasi Cancel Bill</h3>
        <button class="rounded-lg p-2 text-gray-600 hover:bg-gray-100" @click="cancelConfirm.open = false" aria-label="Close">
          ✕
        </button>
      </div>

      <div class="px-5 py-4 text-sm text-gray-700">
        <div class="flex justify-between">
          <span class="text-gray-500">Invoice</span>
          <span class="font-semibold">{{ cancelConfirm.sale?.sale_number || cancelConfirm.sale?.invoice_no || '-' }}</span>
        </div>
        <div class="mt-1 flex justify-between">
          <span class="text-gray-500">Total</span>
          <span class="font-extrabold">Rp {{ money(saleTotal(cancelConfirm.sale)) }}</span>
        </div>

        <div class="mt-3 rounded-xl border border-gray-200 bg-gray-50 p-3">
          <div class="text-xs font-extrabold text-gray-700">Rincian Nominal</div>
          <div class="mt-2 space-y-1 text-xs">
            <div class="flex justify-between">
              <span class="text-gray-500">Subtotal</span>
              <span class="font-semibold">Rp {{ money(cancelConfirm.sale?.subtotal || 0) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-500">Discount</span>
              <span class="font-semibold">- Rp {{ money(cancelConfirm.sale?.discount_amount || 0) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-500">Tax</span>
              <span class="font-semibold">Rp {{ money(cancelConfirm.sale?.tax_amount || 0) }}</span>
            </div>
            <div class="h-px bg-gray-200 my-1"></div>
            <div class="flex justify-between">
              <span class="text-gray-700 font-extrabold">Grand Total</span>
              <span class="text-gray-900 font-extrabold">Rp {{ money(cancelConfirm.sale?.grand_total || saleTotal(cancelConfirm.sale)) }}</span>
            </div>
          </div>
        </div>
        <div v-if="cancelConfirm.sale?.bill_name" class="mt-1 flex justify-between">
          <span class="text-gray-500">Customer</span>
          <span class="font-semibold">{{ cancelConfirm.sale.bill_name }}</span>
        </div>

        <div class="my-3 border-t border-dashed border-gray-300"></div>

        <div class="text-xs font-semibold text-gray-600 mb-2">Rincian</div>
        <div v-if="(cancelConfirm.sale?.items || []).length === 0" class="text-xs text-gray-500">
          (Tidak ada item)
        </div>
        <div v-else class="space-y-2">
          <div
            v-for="(it, idx) in (cancelConfirm.sale.items || [])"
            :key="it.id || idx"
            class="flex items-start justify-between gap-2 text-xs"
          >
            <div class="min-w-0">
              <div class="font-semibold text-gray-900">
                {{ it.product_name || it.name || '-' }}
                <span v-if="String(it.channel||'').toUpperCase()==='TAKEAWAY'" class="ml-1 text-[10px] text-black font-semibold">TAKEAWAY</span>
              </div>
              <div class="text-[11px] text-gray-500">{{ it.variant_name }}</div>
              <div class="text-[11px] text-gray-600">{{ it.qty }} x Rp {{ money(it.unit_price) }}</div>
            </div>
            <div class="shrink-0 font-semibold">Rp {{ money(it.line_total) }}</div>
          </div>
        </div>
      </div>

      <div class="flex items-center justify-end gap-2 border-t border-gray-200 px-5 py-4">
        <button
          class="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
          @click="cancelConfirm.open = false"
          :disabled="cancelConfirm.loading"
        >
          Batal
        </button>
        <button
          class="rounded-lg bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
          @click="confirmCancel"
          :disabled="cancelConfirm.loading"
        >
          {{ cancelConfirm.loading ? 'Memproses...' : 'Konfirmasi & Hapus' }}
        </button>
      </div>
    </div>
  </div>

</template>

<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { formatYmdHms } from "../lib/datetime";
import { useRoute } from "vue-router";
import { api, extractApiError, toQueryParams } from "../lib/api";
import { SALES_CHANNELS } from "../lib/constants";
import { useOutletAutoReload } from "../composables/useOutletAutoReload";

const route = useRoute();

const isCashier = computed(
  () => route.meta?.area === "cashier" || String(route.path).startsWith("/c")
);

const canCashierReport = computed(() => {
  // PATCH12-REPORT-VISIBILITY:
  // Show entry in POS -> Sales menu for cashier area.
  // API is still protected by permission middleware; if user lacks permission,
  // they will get 403 on the report page.
  return isCashier.value
})

const filters = reactive({
  q: "",
  channel: "",
  date_from: "",
  date_to: "",
  per_page: 10,
  sort: "created_at",
  dir: "desc",
  page: 1
});

const items = ref([]);
const pagination = reactive({ current_page: 1, last_page: 1, total: 0 });

function money(n) {
  return Number(n || 0).toLocaleString("id-ID");
}
function fmtDate(v) {
  return formatYmdHms(v);
}

async function load() {
  const params = toQueryParams({ ...filters });
  const res = await api.get(`/sales?${params}`);
  const data = res?.data?.data || {};
  items.value = data.items || [];
  Object.assign(pagination, data.pagination || {});
}

function applyFilters() {
  filters.page = 1;
  load();
}
function resetFilters() {
  Object.assign(filters, { q: "", channel: "", date_from: "", date_to: "", page: 1 });
  load();
}
function goPage(p) {
  filters.page = p;
  load();
}


const cancelConfirm = reactive({
  open: false,
  loading: false,
  sale: null,
})

function isCancelRequested(s) {
  const status = String(s?.cancel_request_status || s?.cancel_status || s?.cancel_request?.status || '').toUpperCase()
  if (status === 'PENDING') return true
  if (s?.cancel_requested === true) return true
  if (s?.has_cancel_request === true) return true
  return false
}

function saleTotal(s) {
  if (!s) return 0
  const candidates = [
    s.grand_total,
    s.total,
    s.total_amount,
    s.amount_total,
    s.paid_total,
  ]
  for (const v of candidates) {
    const n = Number(v)
    if (Number.isFinite(n) && n > 0) return n
  }
  return 0
}

async function openCancelConfirm(s) {
  cancelConfirm.open = true
  cancelConfirm.loading = true
  cancelConfirm.sale = s

  try {
    // fetch detail for receipt breakdown
    const res = await api.get(`/sales/${s.id}`)
    cancelConfirm.sale = res?.data?.data || s
  } catch (err) {
    const e = extractApiError(err)
    banner.value = { type: 'error', message: e.message }
  } finally {
    cancelConfirm.loading = false
  }
}

async function confirmCancel() {
  if (!cancelConfirm.sale?.id) return
  cancelConfirm.loading = true
  try {
    await api.post(`/sales/${cancelConfirm.sale.id}/cancel-confirm`)
    cancelConfirm.open = false
    cancelConfirm.sale = null
    setBanner('success', 'Sale cancelled & deleted')
    await load()
  } catch (err) {
    const e = extractApiError(err)
    setBanner('error', e.message)
  } finally {
    cancelConfirm.loading = false
  }
}

onMounted(load);

// Auto refresh list when Admin switches outlet scope
useOutletAutoReload(() => {
  filters.page = 1;
  load();
});
</script>

<style scoped>

</style>
