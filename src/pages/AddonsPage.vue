<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 class="text-xl font-semibold text-gray-900">Add-ons</h1>
        <p class="mt-1 text-sm text-gray-600">
          Master data add-ons per outlet (Tahap 1 / Step 6).
        </p>
      </div>

      <div class="flex items-center gap-2">
        <button
          v-if="canCreate"
          type="button"
          class="rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white hover:bg-gray-800 focus:outline-none focus:ring-4 focus:ring-gray-200"
          @click="openCreate"
        >
          + New Add-on
        </button>
      </div>
    </div>

    <div class="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm md:p-6">
      <div class="grid grid-cols-1 gap-3 md:grid-cols-4">
        <div class="md:col-span-2">
          <label class="mb-1 block text-sm font-medium text-gray-700">Search</label>
          <input
            v-model.trim="filters.q"
            type="text"
            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
            placeholder="Search name..."
            @keyup.enter="fetchAddons"
          />
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Status</label>
          <select
            v-model="filters.is_active"
            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
            @change="fetchAddons"
          >
            <option :value="''">All</option>
            <option :value="'1'">Active</option>
            <option :value="'0'">Inactive</option>
          </select>
        </div>

        <div class="flex items-end gap-2">
          <button
            type="button"
            class="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-50"
            @click="fetchAddons"
          >
            Apply
          </button>
        </div>
      </div>
    </div>

    <div class="rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm text-gray-700">
          <thead class="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th class="px-4 py-3">Name</th>
              <th class="px-4 py-3">Price</th>
              <th class="px-4 py-3">Active</th>
              <th class="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="a in addons" :key="a.id" class="border-t">
              <td class="px-4 py-3 font-semibold text-gray-900">{{ a.name }}</td>
              <td class="px-4 py-3">Rp {{ formatRp(a.price) }}</td>
              <td class="px-4 py-3">
                <span
                  class="inline-flex rounded-full px-2.5 py-1 text-xs font-semibold"
                  :class="a.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'"
                >
                  {{ a.is_active ? 'Active' : 'Inactive' }}
                </span>
              </td>
              <td class="px-4 py-3">
                <div class="flex justify-end gap-2">
                  <button
                    v-if="canUpdate"
                    type="button"
                    class="rounded-lg border px-3 py-2 text-sm font-semibold hover:bg-gray-50"
                    @click="openEdit(a)"
                  >
                    Edit
                  </button>
                  <button
                    v-if="canDelete"
                    type="button"
                    class="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                    @click="remove(a)"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="!addons.length">
              <td colspan="4" class="px-4 py-10 text-center text-gray-500">No add-ons</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal -->
    <div v-if="modal.open" class="fixed inset-0 z-50">
      <div class="absolute inset-0 bg-black/40" @click="closeModal"></div>
      <div class="absolute inset-0 flex items-center justify-center p-4">
        <div class="w-full max-w-xl rounded-2xl bg-white shadow-xl border">
          <div class="p-4 border-b">
            <div class="text-lg font-semibold text-gray-900">{{ modal.mode === 'create' ? 'New Add-on' : 'Edit Add-on' }}</div>
          </div>

          <form class="p-4 space-y-4" @submit.prevent="save">
            <div>
              <label class="mb-1 block text-sm font-medium text-gray-700">Name</label>
              <input
                v-model.trim="form.name"
                type="text"
                class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
                required
              />
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label class="mb-1 block text-sm font-medium text-gray-700">Price (IDR)</label>
                <input
                  v-model.number="form.price"
                  type="number"
                  min="0"
                  class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
                  required
                />
              </div>

              <div class="flex items-end">
                <label class="inline-flex items-center gap-2 text-sm font-semibold text-gray-800">
                  <input v-model="form.is_active" type="checkbox" class="h-4 w-4 rounded border-gray-300 text-gray-900 focus:ring-gray-900" />
                  Active
                </label>
              </div>
            </div>

            <div v-if="modal.error" class="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {{ modal.error }}
            </div>

            <div class="flex justify-end gap-2 pt-2">
              <button type="button" class="rounded-lg border px-4 py-3 text-sm font-semibold hover:bg-gray-50" @click="closeModal">
                Cancel
              </button>
              <button type="submit" class="rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white hover:bg-gray-800">
                Save
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { onMounted, reactive, ref, computed } from 'vue'
import { api, extractApiError } from '@/lib/api'
import { useAuthStore } from '@/stores/auth'
import { can } from '@/lib/ability'
import { formatRp } from '@/stores/cartStore'

const auth = useAuthStore()

const canCreate = computed(() => can(auth.permissions, 'addon.create'))
const canUpdate = computed(() => can(auth.permissions, 'addon.update'))
const canDelete = computed(() => can(auth.permissions, 'addon.delete'))

const filters = reactive({ q: '', is_active: '' })
const addons = ref([])

const modal = reactive({ open: false, mode: 'create', id: null, error: null })
const form = reactive({ name: '', price: 0, is_active: true })

function openCreate() {
  modal.open = true
  modal.mode = 'create'
  modal.id = null
  modal.error = null
  form.name = ''
  form.price = 0
  form.is_active = true
}

function openEdit(a) {
  modal.open = true
  modal.mode = 'edit'
  modal.id = a.id
  modal.error = null
  form.name = a.name
  form.price = Number(a.price || 0)
  form.is_active = !!a.is_active
}

function closeModal() {
  modal.open = false
  modal.error = null
}

async function fetchAddons() {
  try {
    const params = {
      q: filters.q || undefined,
      is_active: filters.is_active === '' ? undefined : filters.is_active === '1',
      per_page: 100,
      sort: 'name',
      dir: 'asc',
    }
    const res = await api.get('/addons', { params })
    addons.value = res?.data?.data?.items || []
  } catch (e) {
    // silent for now
  }
}

async function save() {
  modal.error = null
  try {
    const payload = {
      name: form.name,
      price: Number(form.price || 0),
      is_active: !!form.is_active,
    }

    if (modal.mode === 'create') {
      await api.post('/addons', payload)
    } else {
      await api.put(`/addons/${modal.id}`, payload)
    }

    closeModal()
    await fetchAddons()
  } catch (e) {
    modal.error = extractApiError(e) || 'Failed to save.'
  }
}

async function remove(a) {
  if (!confirm(`Delete add-on "${a.name}"?`)) return
  try {
    await api.delete(`/addons/${a.id}`)
    await fetchAddons()
  } catch (e) {
    alert(extractApiError(e) || 'Failed to delete.')
  }
}

onMounted(fetchAddons)
</script>
