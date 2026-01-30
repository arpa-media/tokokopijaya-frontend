<template>
  <div class="rounded-xl border border-gray-200 bg-white overflow-hidden">
    <!-- header strip -->
    <div class="px-4 py-3 bg-gray-50 border-b border-gray-200">
      <div class="text-sm font-extrabold text-gray-900">{{ title }}</div>
      <div v-if="subtitle" class="mt-0.5 text-xs text-gray-500">{{ subtitle }}</div>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full text-left text-sm">
        <thead class="bg-white text-[11px] uppercase text-gray-500 border-b border-gray-200">
          <tr>
            <th class="px-4 py-3 font-extrabold">{{ col1 }}</th>
            <th class="px-4 py-3 font-extrabold">Trx</th>
            <th class="px-4 py-3 font-extrabold">Gross</th>
          </tr>
        </thead>

        <tbody class="divide-y divide-gray-100">
          <tr v-if="rows.length === 0">
            <td class="px-4 py-4 text-gray-500" colspan="3">No data.</td>
          </tr>

          <tr
            v-else
            v-for="(r, idx) in rows"
            :key="idx"
            class="hover:bg-blue-50/50 transition-colors"
          >
            <td class="px-4 py-3">
              <div class="font-extrabold text-gray-900">{{ r.label }}</div>
              <div v-if="r.subLabel" class="text-xs text-gray-500">{{ r.subLabel }}</div>
            </td>
            <td class="px-4 py-3 font-semibold text-gray-800">{{ r.trx_count }}</td>
            <td class="px-4 py-3 font-extrabold text-gray-900">Rp {{ money(r.gross_sales) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: "" },
  col1: { type: String, default: "Label" },
  rows: { type: Array, default: () => [] }
});

function money(n) {
  return Number(n || 0).toLocaleString("id-ID");
}
</script>
