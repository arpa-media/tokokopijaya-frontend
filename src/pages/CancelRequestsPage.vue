<script setup>
import { onMounted, ref } from 'vue'
import { api } from '@/lib/api'

const items = ref([])
const loading = ref(false)
const error = ref(null)

const show = ref(false)
const selected = ref(null)

async function load() {
  loading.value = true
  error.value = null
  try {
    const res = await api.get('/cancel-requests', { params: { status: 'PENDING', per_page: 100 } })
    const data = res?.data?.data || res?.data || {}
    items.value = data.items || []
  } catch (e) {
    error.value = e?.response?.data?.message || e?.message || 'Failed to load'
  } finally {
    loading.value = false
  }
}

function openConfirm(req) {
  selected.value = req
  show.value = true
}

function closeConfirm() {
  selected.value = null
  show.value = false
}

async function confirmDelete() {
  if (!selected.value?.id) return
  try {
    await api.post(`/cancel-requests/${selected.value.id}/confirm-delete`, { note: 'Approved & deleted' })
    closeConfirm()
    await load()
  } catch (e) {
    alert(e?.response?.data?.message || e?.message || 'Failed')
  }
}

onMounted(load)
</script>

<template>
  <div class="p-6">
    <div class="flex items-center justify-between">
      <h1 class="text-xl font-extrabold text-gray-900">Cancel Requests</h1>
      <button class="rounded-lg border border-gray-200 px-4 py-2 text-sm hover:bg-gray-50" @click="load">
        Refresh
      </button>
    </div>

    <div v-if="error" class="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
      {{ error }}
    </div>

    <div class="mt-4 rounded-xl border border-gray-200 bg-white">
      <div class="border-b px-4 py-3 text-sm font-semibold text-gray-700">
        Pending requests
      </div>

      <div v-if="loading" class="p-4 text-sm text-gray-500">Loading...</div>

      <div v-else-if="items.length === 0" class="p-4 text-sm text-gray-500">
        Tidak ada request cancel.
      </div>

      <div v-else class="divide-y">
        <div v-for="req in items" :key="req.id" class="p-4">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <div class="text-sm font-extrabold text-gray-900">
                {{ req.sale?.sale_number || req.sale_number || 'Sale' }}
              </div>
              <div class="mt-1 text-xs text-gray-600">
                Requested by: <span class="font-semibold">{{ req.requested_by_name }}</span>
              </div>
              <div v-if="req.reason" class="mt-1 text-xs text-gray-600">Reason: {{ req.reason }}</div>
            </div>

            <button
              class="shrink-0 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              @click="openConfirm(req)"
            >
              Cancel Bill
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Confirm Modal -->
    <div v-if="show" class="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
      <div class="w-full max-w-md rounded-2xl bg-white p-5 shadow">
        <div class="text-lg font-extrabold text-gray-900">Konfirmasi Cancel Bill</div>
        <div class="mt-3 text-sm text-gray-700">
          <div>Receipt: <b>{{ selected?.sale?.sale_number || '-' }}</b></div>
          <div>Total: <b>Rp {{ Number(selected?.sale?.grand_total || 0).toLocaleString('id-ID') }}</b></div>
        </div>

        <div class="mt-5 flex justify-end gap-2">
          <button class="rounded-lg border border-gray-200 px-4 py-2 text-sm" @click="closeConfirm">
            Batal
          </button>
          <button class="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white" @click="confirmDelete">
            Konfirmasi & Hapus
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
