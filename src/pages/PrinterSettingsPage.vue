<template>
  <div class="p-4 pb-24 max-w-screen-md mx-auto">
    <div class="flex items-center justify-between">
      <div>
        <div class="text-lg font-extrabold">Printer Settings</div>
        <div class="text-xs text-gray-500">POS > Receipt Modal > Print Semua</div>
      </div>

      <button
        class="h-10 px-4 rounded-xl border border-gray-200 bg-white text-sm font-extrabold text-gray-700 hover:bg-gray-50 active:scale-[0.99]"
        @click="store.reset()"
      >
        Reset
      </button>
    </div>

    <div class="mt-4 grid grid-cols-2 gap-4">
      <!-- Print jobs toggles -->
      <div class="rounded-2xl border border-gray-200 bg-white p-4">
        <div class="font-extrabold">Aktifkan Print Job</div>
        <div class="text-xs text-gray-500 mt-1">
          Jika dimatikan, maka tombol <b>Print Semua</b> tidak akan menjalankan job itu.
        </div>

        <div class="mt-4 space-y-3">
          <label v-for="j in jobs" :key="j.key" class="flex items-center justify-between gap-3">
            <div class="min-w-0">
              <div class="font-bold text-gray-900">{{ j.label }}</div>
              <div class="text-xs text-gray-500">{{ j.desc }}</div>
            </div>

            <input
              type="checkbox"
              class="h-5 w-5"
              :checked="!!store.enabled_jobs[j.key]"
              @change="store.setJobEnabled(j.key, $event.target.checked)"
            />
          </label>
        </div>
      </div>

      <!-- Printer mapping (projected to Capacitor later) -->
      <div class="rounded-2xl border border-gray-200 bg-white p-4">
        <div class="font-extrabold">Mapping Printer per Job</div>
        <div class="text-xs text-gray-500 mt-1">
          Web biasanya tidak bisa memilih printer spesifik per job.
          Setting ini disiapkan untuk proyeksi di Capacitor (Android) nanti.
        </div>

        <div class="mt-4 space-y-3">
          <div v-for="j in jobs" :key="'map-'+j.key" class="flex items-center justify-between gap-3">
            <div class="font-bold text-gray-900">{{ j.label }}</div>
            <select
              class="h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-700"
              :value="store.printer_map[j.key]"
              @change="store.setPrinter(j.key, $event.target.value)"
            >
              <option value="default">Default</option>
              <option value="printer_a">Printer A</option>
              <option value="printer_b">Printer B</option>
            </select>
          </div>
        </div>

        <div class="mt-3 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-3">
          Catatan: opsi Printer A/B hanya placeholder. Saat sudah diproyeksikan ke Capacitor,
          dropdown ini akan diisi dari daftar printer Bluetooth/USB yang terdeteksi.
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { usePrinterSettingsStore } from '@/stores/printerSettings'

const store = usePrinterSettingsStore()

const jobs = computed(() => [
  { key: 'receipt', label: 'Receipt', desc: 'Struk pembayaran' },
  { key: 'kitchen', label: 'Kitchen', desc: 'Print dapur' },
  { key: 'bar', label: 'Bar', desc: 'Print bar (square)' },
  { key: 'table', label: 'Table', desc: 'Print meja / table' },
])
</script>
