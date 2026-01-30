<template>
  <div class="min-h-screen bg-gray-50">
    <div class="mx-auto flex min-h-screen max-w-screen-sm items-center px-4">
      <div class="w-full rounded-2xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
        <div class="mb-8 text-center">
          <img src="/logo.png" alt="Logo" class="mx-auto mb-3 h-12 w-12 rounded-2xl object-contain" />
          <h1 class="text-xl font-semibold text-gray-900">{{ appName }}</h1>
          <p class="mt-1 text-sm text-gray-600">
            Pilih halaman untuk melanjutkan
          </p>
        </div>

        <div class="space-y-4">
          <!-- Backoffice -->
          <RouterLink
            to="/portal"
            class="flex items-center justify-between rounded-xl border border-gray-200 p-4 transition hover:border-gray-900 hover:bg-gray-50"
          >
            <div>
              <p class="font-semibold text-gray-900">Backoffice</p>
              <p class="text-sm text-gray-500">Masuk portal Backoffice</p>
            </div>
            <span class="text-gray-400">→</span>
          </RouterLink>

          <!-- POS -->
          <RouterLink
            to="/login/pos"
            class="flex items-center justify-between rounded-xl border border-gray-200 p-4 transition hover:border-gray-900 hover:bg-gray-50"
          >
            <div>
              <p class="font-semibold text-gray-900">POS</p>
              <p class="text-sm text-gray-500">Transaksi & pembayaran</p>
            </div>
            <span class="text-gray-400">→</span>
          </RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";

const appName = computed(() => import.meta.env.VITE_APP_NAME || "Toko Kopi Jaya PoS");
</script>
