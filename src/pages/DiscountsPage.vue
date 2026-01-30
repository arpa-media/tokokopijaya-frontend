<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 class="text-xl font-semibold text-gray-900">Discounts</h1>
        <p class="mt-1 text-sm text-gray-600">
          Kelola Paket Discount per outlet (muncul sebagai tombol di POS cashier).
        </p>
      </div>

      <div class="flex items-center gap-2">
        <button
          v-if="canCreate"
          type="button"
          class="rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white hover:bg-gray-800 focus:outline-none focus:ring-4 focus:ring-gray-200 disabled:opacity-60"
          @click="openCreate"
          :disabled="!scopeOkForOutletOps"
        >
          + New Discount
        </button>
      </div>
    </div>

    <div
      v-if="!scopeOkForOutletOps"
      class="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"
    >
      Mode <span class="font-semibold">All Outlets</span> tidak bisa dipakai untuk kelola Discounts (aktif/nonaktif per outlet).
      Pilih salah satu outlet di selector topbar.
    </div>

    <div v-else class="rounded-lg border border-gray-200 bg-white p-3 text-sm text-gray-700">
      Outlet aktif sekarang: <span class="font-semibold">{{ activeOutletName }}</span>
    </div>

    <!-- Filters -->
    <div class="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm md:p-6">
      <div class="grid grid-cols-1 gap-3 md:grid-cols-6">
        <div class="md:col-span-2">
          <label class="mb-1 block text-sm font-medium text-gray-700">Search</label>
          <input
            v-model.trim="filters.q"
            type="text"
            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
            placeholder="Search code/name..."
            @keyup.enter="applyFilters"
          />
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Applies</label>
          <select
            v-model="filters.applies_to"
            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
          >
            <option value="">All</option>
            <option value="GLOBAL">Global</option>
            <option value="PRODUCT">Product</option>
            <option value="CUSTOMER">Customer</option>
          </select>
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Status</label>
          <select
            v-model="filters.is_active"
            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
          >
            <option value="">All</option>
            <option value="1">Active</option>
            <option value="0">Inactive</option>
          </select>
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Sort</label>
          <select
            v-model="filters.sort"
            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
          >
            <option value="updated_at">Updated</option>
            <option value="code">Code</option>
            <option value="name">Name</option>
            <option value="is_active">Active</option>
            <option value="created_at">Created</option>
          </select>
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Dir</label>
          <select
            v-model="filters.dir"
            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
          >
            <option value="desc">DESC</option>
            <option value="asc">ASC</option>
          </select>
        </div>
      </div>

      <div class="mt-4 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-200"
            @click="applyFilters"
            :disabled="loading"
          >
            Apply
          </button>
          <button
            type="button"
            class="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-200"
            @click="resetFilters"
            :disabled="loading"
          >
            Reset
          </button>
        </div>

        <div class="flex items-center gap-2">
          <label class="text-sm text-gray-700">Per page</label>
          <select
            v-model.number="filters.per_page"
            class="rounded-lg border border-gray-300 bg-gray-50 p-2 text-sm text-gray-900"
            @change="applyFilters"
          >
            <option :value="10">10</option>
            <option :value="15">15</option>
            <option :value="25">25</option>
            <option :value="50">50</option>
          </select>
        </div>
      </div>

      <div v-if="banner" class="mt-4 rounded-lg border p-3 text-sm"
           :class="banner.type === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-green-200 bg-green-50 text-green-700'">
        {{ banner.message }}
      </div>
    </div>

    <!-- Table -->
    <div class="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm text-gray-700">
          <thead class="bg-gray-50 text-xs uppercase text-gray-600">
            <tr>
              <th class="px-4 py-3">Code</th>
              <th class="px-4 py-3">Name</th>
              <th class="px-4 py-3">Applies</th>
              <th class="px-4 py-3">Type</th>
              <th class="px-4 py-3">Value</th>
              <th class="px-4 py-3">Active</th>
              <th class="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="7" class="px-4 py-6 text-center text-gray-500">Loading…</td>
            </tr>
            <tr v-else-if="!items.length">
              <td colspan="7" class="px-4 py-6 text-center text-gray-500">No data</td>
            </tr>
            <tr v-else v-for="row in items" :key="row.id" class="border-t">
              <td class="px-4 py-3 font-semibold text-gray-900">{{ row.code }}</td>
              <td class="px-4 py-3">{{ row.name }}</td>
              <td class="px-4 py-3">{{ row.applies_to }}</td>
              <td class="px-4 py-3">{{ row.discount_type }}</td>
              <td class="px-4 py-3">
                <span v-if="row.discount_type === 'PERCENT'">{{ row.discount_value }}%</span>
                <span v-else>Rp {{ formatRp(row.discount_value) }}</span>
              </td>
              <td class="px-4 py-3">
                <span
                  class="inline-flex items-center rounded-full px-2 py-1 text-xs font-semibold"
                  :class="row.is_active ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-gray-50 text-gray-600 border border-gray-200'"
                >
                  {{ row.is_active ? 'Active' : 'Inactive' }}
                </span>
              </td>
              <td class="px-4 py-3 text-right whitespace-nowrap">
                <button
                  v-if="canUpdate"
                  class="rounded-lg border px-3 py-2 text-sm font-medium"
                  :class="row.is_active
                    ? 'border-amber-200 bg-white text-amber-700 hover:bg-amber-50'
                    : 'border-green-200 bg-white text-green-700 hover:bg-green-50'"
                  @click="toggleActive(row)"
                >
                  {{ row.is_active ? 'Deactivate' : 'Activate' }}
                </button>
                <button
                  v-if="canUpdate"
                  class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  @click="openEdit(row)"
                >
                  Edit
                </button>
                <button
                  v-if="canDelete"
                  class="ml-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
                  @click="openDelete(row)"
                >
                  Delete
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="flex items-center justify-between border-t bg-gray-50 px-4 py-3 text-sm text-gray-700">
        <div>
          Page {{ pagination.current_page }} / {{ pagination.last_page }} • Total {{ pagination.total }}
        </div>
        <div class="flex items-center gap-2">
          <button
            class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
            :disabled="loading || pagination.current_page <= 1"
            @click="goPage(pagination.current_page - 1)"
          >
            Prev
          </button>
          <button
            class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
            :disabled="loading || pagination.current_page >= pagination.last_page"
            @click="goPage(pagination.current_page + 1)"
          >
            Next
          </button>
        </div>
      </div>
    </div>

    <!-- Create/Edit Modal -->
    <div v-if="form.open" class="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
      <div class="w-full max-w-2xl rounded-2xl bg-white shadow-xl border border-gray-200 overflow-hidden">
        <div class="flex items-center justify-between border-b bg-gray-50 px-4 py-3">
          <div class="text-base font-semibold text-gray-900">
            {{ form.mode === 'create' ? 'New Discount' : 'Edit Discount' }}
          </div>
          <button class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50" @click="closeForm">
            Close
          </button>
        </div>

        <div class="p-4 space-y-4 max-h-[70vh] overflow-auto">
          <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <label class="mb-1 block text-sm font-medium text-gray-700">Code</label>
              <input v-model.trim="form.data.code" type="text" class="w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900" placeholder="DISC10" />
            </div>
            <div>
              <label class="mb-1 block text-sm font-medium text-gray-700">Name</label>
              <input v-model.trim="form.data.name" type="text" class="w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900" placeholder="Promo 10%" />
            </div>

            <div>
              <label class="mb-1 block text-sm font-medium text-gray-700">Applies To</label>
              <select v-model="form.data.applies_to" class="w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900">
                <option value="GLOBAL">GLOBAL</option>
                <option value="PRODUCT">PRODUCT</option>
                <option value="CUSTOMER">CUSTOMER</option>
              </select>
            </div>

            <div>
              <label class="mb-1 block text-sm font-medium text-gray-700">Discount Type</label>
              <select v-model="form.data.discount_type" class="w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900">
                <option value="PERCENT">PERCENT</option>
                <option value="FIXED">FIXED</option>
              </select>
            </div>

            <div>
              <label class="mb-1 block text-sm font-medium text-gray-700">Value</label>
              <input v-model.number="form.data.discount_value" type="number" class="w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900" />
              <div class="mt-1 text-xs text-gray-500">
                <span v-if="form.data.discount_type === 'PERCENT'">0 - 100</span>
                <span v-else>Rupiah amount</span>
              </div>
            </div>

            <div class="flex items-end gap-2">
              <label class="inline-flex items-center gap-2 text-sm text-gray-700">
                <input type="checkbox" v-model="form.data.is_active" class="rounded border-gray-300" />
                Active
              </label>
            </div>
          </div>

          <!-- Product attach -->
          <div v-if="form.data.applies_to === 'PRODUCT'" class="rounded-xl border border-gray-200 bg-gray-50 p-3">
            <div class="text-sm font-semibold text-gray-900">Attach Products</div>
            <div class="mt-2 max-h-56 overflow-auto rounded-lg border border-gray-200 bg-white p-2">
              <label v-for="p in productOptions" :key="p.id" class="flex items-center gap-2 px-2 py-1 text-sm">
                <input type="checkbox" :value="p.id" v-model="form.data.product_ids" class="rounded border-gray-300" />
                <span class="text-gray-900">{{ p.name }}</span>
              </label>
              <div v-if="!productOptions.length" class="p-2 text-sm text-gray-500">No products loaded.</div>
            </div>
          </div>

          <!-- Customer attach -->
          <div v-if="form.data.applies_to === 'CUSTOMER'" class="rounded-xl border border-gray-200 bg-gray-50 p-3">
            <div class="text-sm font-semibold text-gray-900">Attach Customers (subtotal semua cart)</div>

            <div class="mt-2 flex gap-2">
              <input
                v-model.trim="customerSearch"
                type="text"
                class="flex-1 rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-900"
                placeholder="Search customer name/phone..."
                @keyup.enter="searchCustomers"
              />
              <button
                type="button"
                class="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
                @click="searchCustomers"
              >
                Search
              </button>
            </div>

            <div v-if="customerResults.length" class="mt-2 max-h-48 overflow-auto rounded-lg border border-gray-200 bg-white p-2">
              <button
                v-for="c in customerResults"
                :key="c.id"
                type="button"
                class="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-gray-50"
                @click="addCustomer(c)"
              >
                <div class="font-semibold text-gray-900">{{ c.name }}</div>
                <div class="text-xs text-gray-500">{{ c.phone || c.email || c.id }}</div>
              </button>
            </div>

            <div class="mt-2 flex flex-wrap gap-2">
              <span
                v-for="cid in form.data.customer_ids"
                :key="cid"
                class="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-semibold text-gray-700"
              >
                {{ findCustomerLabel(cid) }}
                <button type="button" class="text-gray-500 hover:text-gray-900" @click="removeCustomer(cid)">×</button>
              </span>
            </div>
          </div>

          <div v-if="formError" class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {{ formError }}
          </div>
        </div>

        <div class="flex gap-2 border-t bg-white px-4 py-3">
          <button
            class="flex-1 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
            :disabled="saving"
            @click="closeForm"
          >
            Cancel
          </button>
          <button
            class="flex-1 rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-60"
            :disabled="saving"
            @click="submitForm"
          >
            {{ saving ? 'Saving…' : 'Save' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Delete confirm -->
    <div v-if="deleteConfirm.open" class="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
      <div class="w-full max-w-md rounded-2xl bg-white shadow-xl border border-gray-200 overflow-hidden">
        <div class="border-b bg-gray-50 px-4 py-3 font-semibold text-gray-900">Delete Discount</div>
        <div class="p-4 text-sm text-gray-700">
          Hapus discount <span class="font-semibold">{{ deleteConfirm.row?.code }}</span>?
        </div>
        <div class="flex gap-2 border-t bg-white px-4 py-3">
          <button class="flex-1 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50" @click="deleteConfirm.open=false">
            Cancel
          </button>
          <button class="flex-1 rounded-lg bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60" :disabled="saving" @click="confirmDelete">
            {{ saving ? 'Deleting…' : 'Delete' }}
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { api } from '@/lib/api'
import { formatRp } from '@/stores/cartStore'
import { useAuthStore } from '@/stores/auth'
import { useOutletScopeStore } from '@/stores/outletScope'
import { can } from '@/lib/ability'

const auth = useAuthStore()
const outletScope = useOutletScopeStore()

const canCreate = computed(() => can(auth.permissions, 'discount.create'))
const canUpdate = computed(() => can(auth.permissions, 'discount.update'))
const canDelete = computed(() => can(auth.permissions, 'discount.delete'))

const scopeOkForOutletOps = computed(() => outletScope.mode === 'ONE' && !!outletScope.outletId)
const activeOutletName = computed(() => {
  const id = outletScope.outletId
  const o = (outletScope.outlets || []).find((x) => String(x.id) === String(id))
  return o?.name || id || '—'
})

const loading = ref(false)
const saving = ref(false)
const banner = ref(null)

const filters = ref({
  q: '',
  applies_to: '',
  is_active: '',
  sort: 'updated_at',
  dir: 'desc',
  page: 1,
  per_page: 15,
})

const items = ref([])
const pagination = ref({ current_page: 1, per_page: 15, total: 0, last_page: 1 })

const productOptions = ref([])
const customerCache = ref(new Map()) // id -> label
const customerSearch = ref('')
const customerResults = ref([])

const form = ref({
  open: false,
  mode: 'create',
  id: null,
  data: {
    code: '',
    name: '',
    applies_to: 'GLOBAL',
    discount_type: 'PERCENT',
    discount_value: 0,
    is_active: true,
    starts_at: null,
    ends_at: null,
    product_ids: [],
    customer_ids: [],
  },
})

const formError = ref(null)

function resetFilters() {
  filters.value = { q: '', applies_to: '', is_active: '', sort: 'updated_at', dir: 'desc', page: 1, per_page: 15 }
  applyFilters()
}

function applyFilters() {
  filters.value.page = 1
  load()
}

function goPage(p) {
  filters.value.page = p
  load()
}

async function loadProducts() {
  try {
    // Backend caps per_page at 100. Also load only active products in selected outlet.
    const res = await api.get('/products', { params: { page: 1, per_page: 100, is_active: 1, sort: 'name', dir: 'asc' } })
    productOptions.value = res?.data?.data?.items || []
  } catch {
    productOptions.value = []
  }
}

async function toggleActive(row) {
  if (!row?.id) return
  saving.value = true
  banner.value = null
  try {
    await api.put(`/discounts/${row.id}`, { is_active: !row.is_active })
    banner.value = { type: 'success', message: `Discount ${row.code} ${row.is_active ? 'deactivated' : 'activated'}.` }
    await load()
  } catch (e) {
    banner.value = { type: 'error', message: e?.response?.data?.message || 'Failed to update status.' }
  } finally {
    saving.value = false
  }
}

async function load() {
  if (!scopeOkForOutletOps.value) return
  loading.value = true
  banner.value = null
  try {
    const res = await api.get('/discounts', { params: { ...filters.value } })
    items.value = res?.data?.data?.items || []
    pagination.value = res?.data?.data?.pagination || { current_page: 1, per_page: filters.value.per_page, total: 0, last_page: 1 }
  } catch (e) {
    banner.value = { type: 'error', message: e?.response?.data?.message || 'Failed to load discounts.' }
    items.value = []
  } finally {
    loading.value = false
  }
}

function openCreate() {
  formError.value = null
  form.value = {
    open: true,
    mode: 'create',
    id: null,
    data: {
      code: '',
      name: '',
      applies_to: 'GLOBAL',
      discount_type: 'PERCENT',
      discount_value: 0,
      is_active: true,
      starts_at: null,
      ends_at: null,
      product_ids: [],
      customer_ids: [],
    },
  }
}

function openEdit(row) {
  formError.value = null
  form.value = {
    open: true,
    mode: 'edit',
    id: row.id,
    data: {
      code: row.code,
      name: row.name,
      applies_to: row.applies_to || 'GLOBAL',
      discount_type: row.discount_type || 'PERCENT',
      discount_value: Number(row.discount_value || 0),
      is_active: !!row.is_active,
      starts_at: row.starts_at || null,
      ends_at: row.ends_at || null,
      product_ids: Array.isArray(row.product_ids) ? [...row.product_ids] : [],
      customer_ids: Array.isArray(row.customer_ids) ? [...row.customer_ids] : [],
    },
  }
}

function closeForm() {
  form.value.open = false
  customerSearch.value = ''
  customerResults.value = []
}

function openDelete(row) {
  deleteConfirm.value = { open: true, row }
}

const deleteConfirm = ref({ open: false, row: null })

async function confirmDelete() {
  if (!deleteConfirm.value.row?.id) return
  saving.value = true
  try {
    await api.delete(`/discounts/${deleteConfirm.value.row.id}`)
    banner.value = { type: 'success', message: 'Discount deleted.' }
    deleteConfirm.value.open = false
    await load()
  } catch (e) {
    banner.value = { type: 'error', message: e?.response?.data?.message || 'Delete failed.' }
  } finally {
    saving.value = false
  }
}

async function submitForm() {
  if (!scopeOkForOutletOps.value) return
  formError.value = null
  saving.value = true
  try {
    const payload = { ...form.value.data }
    // normalize arrays
    payload.product_ids = Array.isArray(payload.product_ids) ? payload.product_ids : []
    payload.customer_ids = Array.isArray(payload.customer_ids) ? payload.customer_ids : []

    if (payload.applies_to !== 'PRODUCT') payload.product_ids = []
    if (payload.applies_to !== 'CUSTOMER') payload.customer_ids = []

    if (form.value.mode === 'create') {
      await api.post('/discounts', payload)
      banner.value = { type: 'success', message: 'Discount created.' }
    } else {
      await api.put(`/discounts/${form.value.id}`, payload)
      banner.value = { type: 'success', message: 'Discount updated.' }
    }

    closeForm()
    await load()
  } catch (e) {
    formError.value = e?.response?.data?.message || 'Save failed.'
  } finally {
    saving.value = false
  }
}

async function searchCustomers() {
  customerResults.value = []
  const q = String(customerSearch.value || '').trim()
  if (!q) return
  try {
    const res = await api.get('/customers/search', { params: { q, limit: 20 } })
    customerResults.value = res?.data?.data?.items || []
  } catch {
    customerResults.value = []
  }
}

function addCustomer(c) {
  const id = c?.id ? String(c.id) : null
  if (!id) return
  if (!form.value.data.customer_ids.includes(id)) form.value.data.customer_ids.push(id)
  customerCache.value.set(id, `${c.name}${c.phone ? ` • ${c.phone}` : ''}`)
  customerResults.value = []
  customerSearch.value = ''
}

function removeCustomer(id) {
  form.value.data.customer_ids = (form.value.data.customer_ids || []).filter((x) => String(x) !== String(id))
}

function findCustomerLabel(id) {
  return customerCache.value.get(String(id)) || String(id)
}

onMounted(async () => {
  if (!outletScope.outlets.length) {
    await outletScope.loadOutlets()
  }
  if (scopeOkForOutletOps.value) {
    await Promise.allSettled([loadProducts(), load()])
  }
})

// Auto reload data when outlet scope changes from topbar
watch(
  () => [outletScope.mode, outletScope.outletId],
  async () => {
    if (!scopeOkForOutletOps.value) return
    await Promise.allSettled([loadProducts(), load()])
  }
)
</script>
