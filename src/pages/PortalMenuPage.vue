<template>
  <div class="min-h-screen bg-gray-50">
    <div class="mx-auto max-w-screen-md px-4 py-8">
      <div class="mb-8 text-center">
        <img src="/logo.png" alt="Logo" class="mx-auto mb-3 h-12 w-12 rounded-2xl object-contain" />
        <h1 class="text-xl font-extrabold text-gray-900">Portal Backoffice</h1>
        <p class="mt-1 text-sm text-gray-600">Pilih portal untuk melanjutkan</p>
      </div>

      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          class="rounded-2xl border border-gray-200 bg-white p-4 text-left shadow-sm transition hover:border-gray-900 hover:bg-gray-50"
          @click="goSales"
        >
          <div class="text-sm font-extrabold text-gray-900">Sales</div>
          <div class="mt-1 text-xs text-gray-500">Login & kelola penjualan</div>
        </button>

        <div v-for="p in dummies" :key="p.key" class="rounded-2xl border border-gray-200 bg-white p-4 text-left shadow-sm opacity-70">
          <div class="text-sm font-extrabold text-gray-900">{{ p.label }}</div>
          <div class="mt-1 text-xs text-gray-500">(Dummy — Fase 2)</div>
        </div>
      </div>

      <div class="mt-8 flex justify-center">
        <RouterLink to="/login" class="text-xs font-semibold text-gray-700 hover:underline">← Kembali</RouterLink>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter, RouterLink } from 'vue-router'

const router = useRouter()

const dummies = [
  { key: 'hr', label: 'HR' },
  { key: 'finance', label: 'Finance' },
  { key: 'inventory', label: 'Inventory' },
  { key: 'bank', label: 'Bank' },
  { key: 'purchasing', label: 'Purchasing' },
  { key: 'ga', label: 'General Affair' },
]

function goSales() {
  router.push({ name: 'login-backoffice-sales' })
}
</script>
