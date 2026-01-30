<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 class="text-xl font-semibold text-gray-900">Customers</h1>
        <p class="mt-1 text-sm text-gray-600">
          Kelola customer (nickname + nomor HP). Customer details lain nantinya diisi sendiri oleh customer.
        </p>
      </div>

      <div class="flex items-center gap-2">
        <button
          v-if="canCreate"
          type="button"
          class="rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white hover:bg-gray-800 focus:outline-none focus:ring-4 focus:ring-gray-200"
          @click="openCreate"
        >
          + New Customer
        </button>
      </div>
    </div>

    <!-- Filters -->
    <div class="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm md:p-6">
      <div class="grid grid-cols-1 gap-3 md:grid-cols-4">
        <div class="md:col-span-2">
          <label class="mb-1 block text-sm font-medium text-gray-700">Search</label>
          <input
            v-model.trim="filters.q"
            type="text"
            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
            placeholder="Search nickname / phone..."
            @keyup.enter="applyFilters"
          />
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Sort</label>
          <select
            v-model="filters.sort"
            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
          >
            <option value="created_at">Created</option>
            <option value="updated_at">Updated</option>
            <option value="name">Name</option>
            <option value="phone">Phone</option>
          </select>
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Direction</label>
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

      <div
        v-if="banner"
        class="mt-4 rounded-lg border p-3 text-sm"
        :class="banner.type === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-green-200 bg-green-50 text-green-700'"
      >
        {{ banner.message }}
      </div>
    </div>

    <!-- Table -->
    <div class="rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm text-gray-700">
          <thead class="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th class="px-6 py-4">Nickname</th>
              <th class="px-6 py-4">Phone</th>
              <th class="px-6 py-4">Updated</th>
              <th class="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td class="px-6 py-5" colspan="4">Loading...</td>
            </tr>

            <tr v-else-if="items.length === 0">
              <td class="px-6 py-5 text-gray-500" colspan="4">No customers found.</td>
            </tr>

            <tr v-else v-for="c in items" :key="c.id" class="border-t">
              <td class="px-6 py-4 font-medium text-gray-900">{{ c.name }}</td>
              <td class="px-6 py-4 font-mono text-xs">{{ c.phone }}</td>
              <td class="px-6 py-4 text-xs text-gray-500">{{ fmtDate(c.updated_at) }}</td>
              <td class="px-6 py-4">
                <div class="flex justify-end gap-2">
                  <RouterLink
                    class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    :to="`/customers/${c.id}`"
                  >
                    View
                  </RouterLink>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="flex flex-col gap-2 border-t border-gray-200 px-4 py-4 md:flex-row md:items-center md:justify-between">
        <div class="text-sm text-gray-600">
          Page {{ pagination.current_page }} of {{ pagination.last_page }} — Total {{ pagination.total }}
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

    <!-- Create Modal -->
    <div v-if="modal.open" class="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
      <div class="w-full max-w-lg rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div class="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <h3 class="text-sm font-semibold text-gray-900">New Customer</h3>
          <button class="rounded-lg p-2 text-gray-600 hover:bg-gray-100" @click="closeModal" aria-label="Close">
            <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path
                d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 1 0-1.06-1.06L10 8.94 6.28 5.22Z"
              />
            </svg>
          </button>
        </div>

        <form class="space-y-4 px-5 py-5" @submit.prevent="submitCreate">
          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Nickname</label>
            <input
              v-model.trim="modal.form.name"
              type="text"
              class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
              placeholder="e.g. Budi"
              required
            />
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Phone</label>
            <input
              v-model.trim="modal.form.phone"
              type="tel"
              class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
              placeholder="e.g. 08123456789"
              required
            />
            <p class="mt-1 text-xs text-gray-500">Hanya angka akan disimpan (tanpa spasi/tanda).</p>
          </div>

          <div v-if="modal.error" class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {{ modal.error }}
          </div>

          <div class="flex items-center justify-end gap-2 border-t border-gray-200 pt-4">
            <button
              type="button"
              class="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
              @click="closeModal"
              :disabled="modal.loading"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-60"
              :disabled="modal.loading"
            >
              {{ modal.loading ? 'Saving...' : 'Save' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useOutletScopeStore } from '../stores/outletScope'
import { can } from '../lib/ability'
import { api, extractApiError } from '../lib/api'
import { formatDateTime } from '../lib/datetime'

const auth = useAuthStore()
const outletScope = useOutletScopeStore()

const canCreate = computed(() => can(auth.permissions, 'customer.create'))

const loading = ref(false)
const banner = ref(null)
const items = ref([])
const pagination = reactive({ current_page: 1, per_page: 15, last_page: 1, total: 0 })

const filters = reactive({
  q: '',
  sort: 'created_at',
  dir: 'desc',
  page: 1,
  per_page: 15,
})

const modal = reactive({
  open: false,
  loading: false,
  error: '',
  form: { name: '', phone: '' },
})

function fmtDate(v) {
  return formatDateTime(v)
}

function resolveOutletId() {
  if (auth?.user?.outlet_id) return String(auth.user.outlet_id)
  // Router guard already tries to auto-pick a single outlet when needed.
  if (outletScope?.mode === 'ONE' && outletScope?.selectedOutletId) return String(outletScope.selectedOutletId)
  return outletScope?.headerValue && outletScope.headerValue !== 'ALL' ? String(outletScope.headerValue) : ''
}

async function fetchList() {
  loading.value = true
  banner.value = null
  try {
    const res = await api.get('/customers', {
      params: {
        q: filters.q,
        sort: filters.sort,
        dir: filters.dir,
        page: filters.page,
        per_page: filters.per_page,
      },
    })
    const data = res?.data?.data || res?.data
    items.value = data?.items || []
    const p = data?.pagination || {}
    pagination.current_page = p.current_page || filters.page
    pagination.per_page = p.per_page || filters.per_page
    pagination.last_page = p.last_page || 1
    pagination.total = p.total || 0
  } catch (err) {
    const e = extractApiError(err)
    banner.value = { type: 'error', message: e.message || 'Failed to load customers' }
    items.value = []
    pagination.current_page = 1
    pagination.last_page = 1
    pagination.total = 0
  } finally {
    loading.value = false
  }
}

function applyFilters() {
  filters.page = 1
  fetchList()
}

function resetFilters() {
  filters.q = ''
  filters.sort = 'created_at'
  filters.dir = 'desc'
  filters.page = 1
  filters.per_page = 15
  fetchList()
}

function goPage(p) {
  filters.page = p
  fetchList()
}

function openCreate() {
  modal.open = true
  modal.loading = false
  modal.error = ''
  modal.form.name = ''
  modal.form.phone = ''
}

function closeModal() {
  modal.open = false
}

function normalizePhone(raw) {
  return String(raw || '').replace(/\D+/g, '')
}

async function submitCreate() {
  modal.loading = true
  modal.error = ''
  try {
    // PATCH-CUST-01: customer is global, outlet_id optional (backward compatible)
    const outletId = resolveOutletId()
    const payload = {
      name: String(modal.form.name || '').trim(),
      phone: normalizePhone(modal.form.phone),
    }
    if (outletId) payload.outlet_id = outletId

    await api.post('/customers', payload)

    modal.open = false
    banner.value = { type: 'success', message: 'Customer created.' }
    await fetchList()
  } catch (err) {
    const e = extractApiError(err)
    modal.error = e.message || 'Failed to create customer'
  } finally {
    modal.loading = false
  }
}

onMounted(fetchList)
</script>
