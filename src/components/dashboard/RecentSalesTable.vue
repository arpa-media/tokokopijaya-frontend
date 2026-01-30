<template>
  <div class="rounded-xl border border-gray-200 bg-white overflow-hidden">
    <!-- header strip -->
    <div class="flex items-center justify-between gap-2 px-4 py-3 bg-gray-50 border-b border-gray-200">
      <div class="min-w-0">
        <div class="text-sm font-extrabold text-gray-900">{{ title }}</div>
        <div v-if="subtitle" class="mt-0.5 text-xs text-gray-500 truncate">{{ subtitle }}</div>
      </div>

      <div class="flex items-center gap-2">
        <!-- page size -->
        <div class="flex items-center gap-2">
          <span class="text-[11px] font-extrabold text-gray-500">Rows</span>
          <select
            v-model.number="pageSize"
            class="h-10 rounded-lg border border-gray-200 bg-white px-2 text-xs font-extrabold text-gray-700"
          >
            <option :value="5">5</option>
            <option :value="10">10</option>
            <option :value="20">20</option>
            <option :value="50">50</option>
          </select>
        </div>

        <RouterLink
          v-if="to"
          :to="to"
          class="h-10 inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white px-3
                 text-xs font-extrabold text-gray-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700
                 active:scale-[0.99] transition-colors"
        >
          View all
        </RouterLink>
      </div>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full text-left text-sm">
        <thead class="bg-white text-[11px] uppercase text-gray-500 border-b border-gray-200">
          <tr>
            <th class="px-4 py-3 font-extrabold">Sale #</th>
            <th class="px-4 py-3 font-extrabold">Channel</th>
            <th class="px-4 py-3 font-extrabold">Total</th>
            <th class="px-4 py-3 font-extrabold">Payment</th>
            <th class="px-4 py-3 font-extrabold">Time</th>
            <th class="px-4 py-3 font-extrabold text-right">Action</th>
          </tr>
        </thead>

        <tbody class="divide-y divide-gray-100">
          <tr v-if="paginatedRows.length === 0">
            <td class="px-4 py-4 text-gray-500" colspan="6">No sales.</td>
          </tr>

          <tr
            v-else
            v-for="s in paginatedRows"
            :key="s.id"
            class="hover:bg-blue-50/50 transition-colors"
          >
            <td class="px-4 py-3 font-mono text-xs text-gray-900">
              <RouterLink class="hover:underline" :to="{ name: 'sale-detail', params: { id: s.id } }">
                {{ s.sale_number }}
              </RouterLink>
            </td>

            <td class="px-4 py-3 font-semibold text-gray-800">{{ s.channel }}</td>

            <td class="px-4 py-3 font-extrabold text-gray-900">
              Rp {{ money(s.grand_total) }}
            </td>

            <td class="px-4 py-3">
              <div class="text-xs font-extrabold text-gray-900">{{ s.payment_method_name || "-" }}</div>
              <div class="text-[11px] text-gray-500">{{ s.payment_method_type || "" }}</div>
            </td>

            <td class="px-4 py-3 text-xs text-gray-500">
              {{ formatYmdHms(s.created_at) }}
            </td>

            <td class="px-4 py-3 text-right">
              <div class="flex justify-end gap-2">
                <RouterLink
                  class="h-10 inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white px-3
                         text-xs font-extrabold text-gray-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700
                         active:scale-[0.99] transition-colors"
                  :to="{ name: 'sale-detail', params: { id: s.id } }"
                >
                  Receipt
                </RouterLink>

                <RouterLink
                  class="h-10 inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white px-3
                         text-xs font-extrabold text-gray-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700
                         active:scale-[0.99] transition-colors"
                  :to="{ name: 'receipt-print', params: { id: s.id } }"
                >
                  Print
                </RouterLink>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- footer pagination -->
    <div class="flex items-center justify-between gap-3 px-4 py-3 border-t bg-white">
      <div class="text-xs text-gray-500">
        Showing
        <span class="font-extrabold text-gray-700">{{ startItem }}</span>
        -
        <span class="font-extrabold text-gray-700">{{ endItem }}</span>
        of
        <span class="font-extrabold text-gray-700">{{ totalItems }}</span>
      </div>

      <div class="flex items-center gap-2">
        <button
          class="h-10 rounded-lg border border-gray-200 bg-white px-3 text-xs font-extrabold text-gray-700
                 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700"
          :disabled="page <= 1"
          @click="page--"
        >
          Prev
        </button>

        <div class="text-xs font-extrabold text-gray-700">
          Page {{ page }} / {{ totalPages }}
        </div>

        <button
          class="h-10 rounded-lg border border-gray-200 bg-white px-3 text-xs font-extrabold text-gray-700
                 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700"
          :disabled="page >= totalPages"
          @click="page++"
        >
          Next
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { formatYmdHms } from "../../lib/datetime";

const props = defineProps({
  title: { type: String, default: "Recent Sales" },
  subtitle: { type: String, default: "" },
  rows: { type: Array, default: () => [] },
  to: { type: [String, Object], default: null }
});

function money(n) {
  return Number(n || 0).toLocaleString("id-ID");
}

// pagination state
const page = ref(1);
const pageSize = ref(5);

// kalau rows berubah, reset ke page 1 supaya gak kosong
watch(
  () => props.rows,
  () => {
    page.value = 1;
  },
  { deep: true }
);

const totalItems = computed(() => (props.rows || []).length);

const totalPages = computed(() => {
  const size = Math.max(1, Number(pageSize.value || 10));
  return Math.max(1, Math.ceil(totalItems.value / size));
});

// clamp page biar gak lewat batas
watch([page, totalPages], () => {
  if (page.value < 1) page.value = 1;
  if (page.value > totalPages.value) page.value = totalPages.value;
});

const paginatedRows = computed(() => {
  const rows = props.rows || [];
  const size = Math.max(1, Number(pageSize.value || 10));
  const start = (page.value - 1) * size;
  return rows.slice(start, start + size);
});

const startItem = computed(() => {
  if (totalItems.value === 0) return 0;
  const size = Math.max(1, Number(pageSize.value || 10));
  return (page.value - 1) * size + 1;
});

const endItem = computed(() => {
  if (totalItems.value === 0) return 0;
  const size = Math.max(1, Number(pageSize.value || 10));
  return Math.min(totalItems.value, (page.value - 1) * size + size);
});
</script>
