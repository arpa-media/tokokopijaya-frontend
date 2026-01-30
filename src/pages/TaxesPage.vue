<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-xl font-extrabold text-gray-900">Taxes</h1>
        <p class="text-sm text-gray-500">
          Manage tax presets. POS will always use the <span class="font-semibold">default active</span> tax automatically.
        </p>
      </div>

      <button
        type="button"
        class="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800"
        @click="openCreate"
      >
        + New Tax
      </button>
    </div>

    <!-- Table card -->
    <div class="rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div class="border-b border-gray-200 p-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2">
            <input
              v-model="q"
              type="search"
              placeholder="Search..."
              class="h-10 w-64 rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-200"
              @keydown.enter.prevent="load()"
            />
            <button
              type="button"
              class="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              @click="load"
            >
              Search
            </button>
          </div>

          <div class="text-xs text-gray-500">
            {{ loading ? 'Loading…' : `${items.length} item(s)` }}
          </div>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead class="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th class="px-4 py-3">Name</th>
              <th class="px-4 py-3">Type</th>
              <th class="px-4 py-3">Percent</th>
              <th class="px-4 py-3">Status</th>
              <th class="px-4 py-3">Default</th>
              <th class="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            <tr v-for="t in items" :key="t.id" class="hover:bg-gray-50">
              <td class="px-4 py-3">
                <div class="font-semibold text-gray-900">{{ t.display_name }}</div>
                <div class="text-xs text-gray-500">{{ t.id }}</div>
              </td>
              <td class="px-4 py-3">
                <span class="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-semibold text-gray-700">
                  {{ t.jenis_pajak }}
                </span>
              </td>
              <td class="px-4 py-3 font-semibold">{{ Number(t.percent || 0) }}%</td>
              <td class="px-4 py-3">
                <span
                  class="rounded-full px-3 py-1 text-xs font-semibold"
                  :class="t.is_active ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-gray-100 text-gray-600 border border-gray-200'"
                >
                  {{ t.is_active ? 'Active' : 'Inactive' }}
                </span>
              </td>
              <td class="px-4 py-3">
                <span
                  v-if="t.is_default"
                  class="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700"
                >
                  Default
                </span>
                <button
                  v-else
                  type="button"
                  class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                  :disabled="!t.is_active || loadingDefaultId === t.id"
                  @click="setDefault(t)"
                  :title="!t.is_active ? 'Activate first' : 'Set as default'"
                >
                  {{ loadingDefaultId === t.id ? 'Setting…' : 'Set default' }}
                </button>
              </td>
              <td class="px-4 py-3 text-right">
                <div class="inline-flex items-center gap-2">
                  <button
                    type="button"
                    class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                    @click="openEdit(t)"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    class="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                    @click="remove(t)"
                    :disabled="loading"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="!loading && items.length === 0">
              <td colspan="6" class="px-4 py-10 text-center text-sm text-gray-500">
                No taxes found.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal (simple) -->
    <div v-if="form.open" class="fixed inset-0 z-50 flex items-end justify-center bg-gray-900/50 p-4 sm:items-center">
      <div class="w-full max-w-lg rounded-2xl bg-white shadow-lg">
        <div class="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <div class="text-base font-extrabold text-gray-900">
            {{ form.mode === 'create' ? 'New Tax' : 'Edit Tax' }}
          </div>
          <button
            type="button"
            class="h-10 w-10 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50"
            @click="closeForm"
          >
            ✕
          </button>
        </div>

        <div class="space-y-4 p-5">
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1 block text-xs font-semibold text-gray-600">Jenis Pajak</label>
              <input
                v-model="form.data.jenis_pajak"
                type="text"
                class="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-200"
                placeholder="e.g. PPN"
              />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-gray-600">Percent</label>
              <input
                v-model.number="form.data.percent"
                type="number"
                min="0"
                max="100"
                class="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-200"
                placeholder="11"
              />
            </div>
          </div>

          <div>
            <label class="mb-1 block text-xs font-semibold text-gray-600">Display Name</label>
            <input
              v-model="form.data.display_name"
              type="text"
              class="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-200"
              placeholder="PPN 11%"
            />
          </div>

          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1 block text-xs font-semibold text-gray-600">Sort Order (optional)</label>
              <input
                v-model.number="form.data.sort_order"
                type="number"
                class="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-200"
                placeholder="0"
              />
            </div>
            <div class="flex items-end gap-4">
              <label class="inline-flex items-center gap-2 text-sm">
                <input v-model="form.data.is_active" type="checkbox" class="h-4 w-4 rounded border-gray-300" />
                <span class="text-sm font-semibold text-gray-700">Active</span>
              </label>
              <label class="inline-flex items-center gap-2 text-sm">
                <input v-model="form.data.is_default" type="checkbox" class="h-4 w-4 rounded border-gray-300" />
                <span class="text-sm font-semibold text-gray-700">Default</span>
              </label>
            </div>
          </div>

          <div v-if="form.error" class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {{ form.error }}
          </div>
        </div>

        <div class="flex items-center justify-end gap-2 border-t border-gray-200 px-5 py-4">
          <button
            type="button"
            class="h-10 rounded-lg border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            @click="closeForm"
          >
            Cancel
          </button>
          <button
            type="button"
            class="h-10 rounded-lg bg-gray-900 px-4 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-50"
            :disabled="form.saving"
            @click="submit"
          >
            {{ form.saving ? 'Saving…' : 'Save' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { api, extractApiError } from '@/lib/api'
import { useUiStore } from '@/stores/ui'

const items = ref([])
const loading = ref(false)
const loadingDefaultId = ref(null)
const ui = useUiStore()
const q = ref('')

const form = reactive({
  open: false,
  mode: 'create', // create | edit
  id: null,
  saving: false,
  error: null,
  data: {
    jenis_pajak: '',
    display_name: '',
    percent: 0,
    is_active: true,
    is_default: false,
    sort_order: null,
  },
})

function resetForm() {
  form.id = null
  form.saving = false
  form.error = null
  form.data = {
    jenis_pajak: '',
    display_name: '',
    percent: 0,
    is_active: true,
    is_default: false,
    sort_order: null,
  }
}

async function load() {
  loading.value = true
  try {
    const res = await api.get('/taxes', { params: { q: q.value || undefined, per_page: 100 } })
    items.value = res?.data?.data?.items || []
  } catch (err) {
    console.error(err)
    items.value = []
  } finally {
    loading.value = false
  }
}

function openCreate() {
  resetForm()
  form.mode = 'create'
  form.open = true
}

function openEdit(t) {
  resetForm()
  form.mode = 'edit'
  form.id = t.id
  form.data = {
    jenis_pajak: t.jenis_pajak || '',
    display_name: t.display_name || '',
    percent: Number(t.percent || 0),
    is_active: !!t.is_active,
    is_default: !!t.is_default,
    sort_order: t.sort_order ?? null,
  }
  form.open = true
}

function closeForm() {
  form.open = false
}

async function submit() {
  form.saving = true
  form.error = null
  try {
    const payload = {
      jenis_pajak: String(form.data.jenis_pajak || '').trim(),
      display_name: String(form.data.display_name || '').trim(),
      percent: Number(form.data.percent || 0),
      is_active: !!form.data.is_active,
      is_default: !!form.data.is_default,
      sort_order: form.data.sort_order === '' ? null : form.data.sort_order,
    }

    if (form.mode === 'create') {
      await api.post('/taxes', payload)
    } else {
      await api.put(`/taxes/${form.id}`, payload)
    }

    form.open = false
    await load()
  } catch (err) {
    const e = extractApiError(err)
    form.error = e?.details ? `${e.message}\n${JSON.stringify(e.details)}` : e.message
  } finally {
    form.saving = false
  }
}

async function setDefault(t) {
  loadingDefaultId.value = t.id
  try {
    await api.post(`/taxes/${t.id}/set-default`)
    await load()
  } catch (err) {
    const e = extractApiError(err)
    ui.showToast('error', 'Failed to set default tax', e.message)
  } finally {
    loadingDefaultId.value = null
  }
}

async function remove(t) {
  const ok = window.confirm(`Delete tax: ${t.display_name}?`)
  if (!ok) return
  loading.value = true
  try {
    await api.delete(`/taxes/${t.id}`)
    await load()
  } catch (err) {
    const e = extractApiError(err)
    alert(e.message)
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>
