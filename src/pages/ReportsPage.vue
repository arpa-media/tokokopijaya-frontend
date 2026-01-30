<script setup>
import { computed, onMounted, reactive, ref, watch } from "vue";
import { useOutletScopeStore } from "@/stores/outletScope";
import { api } from "@/lib/api";
import { SALES_CHANNELS } from "@/lib/constants";
import { downloadCsv, printHtml } from "@/lib/export";
import { formatYmdHms } from "@/lib/datetime";

const outletScope = useOutletScopeStore();

const tabs = [
  { key: "ledger", label: "Ledger" },
  { key: "item_sold", label: "Item Sold" },
  { key: "recent_sales", label: "Recent Sales" },
  { key: "item_by_product", label: "Item by Product" },
  { key: "item_by_variant", label: "Item by Variant" },
  { key: "tax", label: "Tax" },
  { key: "discount", label: "Discount" },
];

const activeTab = ref("ledger");

function toDateInput(d) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}
function toDateOnly(v) {
  if (!v) return "";
  const s = String(v);
  return s.length >= 10 ? s.slice(0, 10) : s;
}

const now = new Date();
const fromDefault = new Date(now.getFullYear(), now.getMonth(), 1);

const filters = reactive({
  date_from: toDateInput(fromDefault),
  date_to: toDateInput(now),
  payment_method_name: "",
  channel: "",
  sale_number: "",
});

const perPage = ref(20);
const page = ref(1);
const loading = ref(false);
const errorMsg = ref("");

const meta = ref({ current_page: 1, per_page: 20, last_page: 1, total: 0 });
const rows = ref([]);
const ledgerSummary = ref({ grand_total: 0, transaction_count: 0, items_sold: 0 });

function saleShort8(s) {
  const v = String(s || "");
  return v.length <= 8 ? v : v.slice(-8);
}

function money(n) {
  const v = Number(n || 0);
  return new Intl.NumberFormat("id-ID").format(v);
}

function endpointForTab(tabKey) {
  switch (tabKey) {
    case "ledger":
      return "/reports/ledger";
    case "item_sold":
      return "/reports/item-sold";
    case "recent_sales":
      return "/reports/recent-sales";
    case "item_by_product":
      return "/reports/item-by-product";
    case "item_by_variant":
      return "/reports/item-by-variant";
    case "tax":
      return "/reports/tax";
    case "discount":
      return "/reports/discount";
    default:
      return "/reports/ledger";
  }
}

function buildParams() {
  const params = {
    date_from: toDateOnly(filters.date_from),
    date_to: toDateOnly(filters.date_to),
    per_page: perPage.value,
    page: page.value,
  };

  if (activeTab.value === "ledger" || activeTab.value === "tax" || activeTab.value === "discount") {
    if (filters.payment_method_name) params.payment_method_name = filters.payment_method_name;
    if (filters.channel) params.channel = filters.channel;
  }

  if (activeTab.value === "tax" || activeTab.value === "discount") {
    if (filters.sale_number) params.sale_number = filters.sale_number;
  }

  return params;
}

async function fetchData() {
  loading.value = true;
  errorMsg.value = "";
  try {
    const res = await api.get(endpointForTab(activeTab.value), { params: buildParams() });
    const data = res?.data?.data || {};
    rows.value = data?.data || [];
    meta.value =
      data?.meta || { current_page: 1, per_page: perPage.value, last_page: 1, total: rows.value.length };

    if (activeTab.value === "ledger") {
      ledgerSummary.value = data?.summary || { grand_total: 0, transaction_count: 0, items_sold: 0 };
    }
  } catch (e) {
    errorMsg.value = e?.response?.data?.message || "Failed to load report data";
    rows.value = [];
    meta.value = { current_page: 1, per_page: perPage.value, last_page: 1, total: 0 };
    ledgerSummary.value = { grand_total: 0, transaction_count: 0, items_sold: 0 };
  } finally {
    loading.value = false;
  }
}

function apply() {
  page.value = 1;
  fetchData();
}
function prev() {
  if (meta.value.current_page <= 1) return;
  page.value = meta.value.current_page - 1;
  fetchData();
}
function next() {
  if (meta.value.current_page >= meta.value.last_page) return;
  page.value = meta.value.current_page + 1;
  fetchData();
}

const channelOptions = computed(() => [
  { key: "", label: "All Channels" },
  ...SALES_CHANNELS.map((c) => ({ key: c.key, label: c.label })),
]);

// Payment options should match what's shown in table
const paymentOptions = computed(() => {
  const set = new Set();
  for (const r of rows.value || []) {
    if (r?.payment_method_name) set.add(r.payment_method_name);
  }
  const options = [{ name: "", label: "All Methods" }];
  for (const name of Array.from(set).sort()) {
    options.push({ name, label: name });
  }
  return options;
});

function exportCsv() {
  const label = tabs.find((t) => t.key === activeTab.value)?.label || "Report";
  const filename = `report_${activeTab.value}_${filters.date_from}_to_${filters.date_to}.csv`;

  const data = rows.value.map((r) => {
    if (activeTab.value === "ledger") {
      return {
        outlet: r.outlet_code || "",
        sale_no: saleShort8(r.sale_number),
        item: r.item,
        variant: r.variant,
        qty: r.qty,
        unit: r.unit,
        unit_price: r.unit_price,
        channel: r.channel,
        payment_method: r.payment_method_name,
        total: r.total,
        created_at: r.created_at,
      };
    }
    if (activeTab.value === "recent_sales") {
      return {
        outlet: r.outlet_code || "",
        sale_no: saleShort8(r.sale_number),
        customer: r.customer_name,
        items_sold: r.items_sold,
        total: r.total,
        paid: r.paid,
        created_at: r.created_at,
      };
    }
    return r;
  });

  downloadCsv(filename, data, { title: label, range: `${filters.date_from} - ${filters.date_to}` });
}

function printReport() {
  const label = tabs.find((t) => t.key === activeTab.value)?.label || "Report";
  const header = `
    <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:12px;">
      <div>
        <div style="font-size:18px;font-weight:700;">${label}</div>
        <div style="font-size:12px;opacity:.7;">${filters.date_from} s/d ${filters.date_to}</div>
        <div style="font-size:12px;opacity:.7;">Outlet: ${outletScope.headerValue}</div>
      </div>
      <div style="text-align:right;font-size:12px;opacity:.7;">Printed: ${formatYmdHms(new Date())}</div>
    </div>
  `;

  const cols = Object.keys(rows.value?.[0] || {});
  const table = `
    <table style="width:100%;border-collapse:collapse;font-size:12px;">
      <thead>
        <tr>
          ${cols
            .map((c) => `<th style="border:1px solid #ddd;padding:6px;text-align:left;">${c}</th>`)
            .join("")}
        </tr>
      </thead>
      <tbody>
        ${(rows.value || [])
          .map(
            (r) => `
          <tr>
            ${cols
              .map((c) => `<td style="border:1px solid #ddd;padding:6px;">${String(r[c] ?? "")}</td>`)
              .join("")}
          </tr>
        `
          )
          .join("")}
      </tbody>
    </table>
  `;

  const summaryBlock =
    activeTab.value === "ledger"
      ? `
      <div style="display:flex;gap:10px;margin:12px 0;">
        <div style="flex:1;border:1px solid #ddd;padding:10px;border-radius:8px;">
          <div style="font-size:11px;opacity:.7;">Grand Total</div>
          <div style="font-size:16px;font-weight:700;">Rp ${money(ledgerSummary.value.grand_total)}</div>
        </div>
        <div style="flex:1;border:1px solid #ddd;padding:10px;border-radius:8px;">
          <div style="font-size:11px;opacity:.7;">Transactions</div>
          <div style="font-size:16px;font-weight:700;">${ledgerSummary.value.transaction_count}</div>
        </div>
        <div style="flex:1;border:1px solid #ddd;padding:10px;border-radius:8px;">
          <div style="font-size:11px;opacity:.7;">Items Sold</div>
          <div style="font-size:16px;font-weight:700;">${ledgerSummary.value.items_sold}</div>
        </div>
      </div>
    `
      : "";

  printHtml(`${header}${summaryBlock}${table}`, { title: label });
}

const cards = computed(() => {
  const list = rows.value || [];
  const sum = (arr, key) => arr.reduce((a, x) => a + Number(x?.[key] || 0), 0);

  if (activeTab.value === "ledger") {
    return [
      { label: "Grand Total", value: `Rp ${money(ledgerSummary.value.grand_total)}` },
      { label: "Transactions", value: String(ledgerSummary.value.transaction_count || 0) },
      { label: "Items Sold", value: String(ledgerSummary.value.items_sold || 0) },
    ];
  }

  if (activeTab.value === "recent_sales") {
    return [
      { label: "Transactions", value: String(list.length) },
      { label: "Total", value: `Rp ${money(sum(list, "total"))}` },
      { label: "Paid", value: `Rp ${money(sum(list, "paid"))}` },
    ];
  }

  if (activeTab.value === "tax") {
    return [
      { label: "Transactions", value: String(list.length) },
      { label: "Total", value: `Rp ${money(sum(list, "total"))}` },
      { label: "Tax", value: `Rp ${money(sum(list, "tax"))}` },
    ];
  }

  if (activeTab.value === "discount") {
    return [
      { label: "Transactions", value: String(list.length) },
      { label: "Total", value: `Rp ${money(sum(list, "total"))}` },
      { label: "Discount", value: `Rp ${money(sum(list, "discount"))}` },
    ];
  }

  if (activeTab.value === "discount") {
    return [
      { label: "Transactions", value: String(list.length) },
      { label: "Total", value: `Rp ${money(sum(list, "total"))}` },
      { label: "Discount", value: `Rp ${money(sum(list, "discount"))}` },
    ];
  }

  const qtyKey = list[0]?.qty !== undefined ? "qty" : null;
  return [
    { label: "Items", value: String(list.length) },
    { label: "Qty", value: qtyKey ? String(sum(list, qtyKey)) : "-" },
    { label: "Total", value: `Rp ${money(sum(list, "total"))}` },
  ];
});

function setTab(key) {
  activeTab.value = key;
  page.value = 1;
  filters.payment_method_name = "";
  filters.channel = "";
  filters.sale_number = "";
  fetchData();
}

watch(
  () => outletScope.headerValue,
  () => {
    page.value = 1;
    fetchData();
  }
);

onMounted(async () => {
  await fetchData();
});
</script>

<template>
  <div class="p-4 space-y-4">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-xl font-semibold">Reports</h1>
      </div>
      <div class="flex gap-2">
        <button class="px-3 py-2 rounded-lg border bg-white" @click="exportCsv">Download CSV</button>
        <button class="px-3 py-2 rounded-lg border bg-white" @click="printReport">Print</button>
      </div>
    </div>

    <div class="flex flex-wrap gap-2">
      <button
        v-for="t in tabs"
        :key="t.key"
        class="px-3 py-2 rounded-lg border"
        :class="t.key === activeTab ? 'bg-black text-white border-black' : 'bg-white'"
        @click="setTab(t.key)"
      >
        {{ t.label }}
      </button>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-5 gap-3 bg-white border rounded-xl p-3">
      <div>
        <label class="text-xs text-gray-500">Date From</label>
        <input v-model="filters.date_from" type="date" class="w-full mt-1 rounded-lg border p-2" />
      </div>
      <div>
        <label class="text-xs text-gray-500">Date To</label>
        <input v-model="filters.date_to" type="date" class="w-full mt-1 rounded-lg border p-2" />
      </div>

      <div v-if="activeTab === 'ledger' || activeTab === 'tax' || activeTab === 'discount'">
        <label class="text-xs text-gray-500">Payment Method</label>
        <select v-model="filters.payment_method_name" class="w-full mt-1 rounded-lg border p-2">
          <option v-for="o in paymentOptions" :key="o.name" :value="o.name">{{ o.label }}</option>
        </select>
      </div>

      <div v-if="activeTab === 'ledger' || activeTab === 'tax' || activeTab === 'discount'">
        <label class="text-xs text-gray-500">Channel</label>
        <select v-model="filters.channel" class="w-full mt-1 rounded-lg border p-2">
          <option v-for="c in channelOptions" :key="c.key" :value="c.key">{{ c.label }}</option>
        </select>
      </div>

      <div v-if="activeTab === 'tax' || activeTab === 'discount'">
        <label class="text-xs text-gray-500">Sale #</label>
        <input v-model="filters.sale_number" type="text" placeholder="MJFK-001" class="w-full mt-1 rounded-lg border p-2" />
      </div>

      <div class="flex items-end gap-2">
        <button class="px-3 py-2 rounded-lg bg-black text-white" @click="apply">Apply</button>
        <div v-if="loading" class="text-sm text-gray-500">Loading…</div>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
      <div v-for="c in cards" :key="c.label" class="bg-white border rounded-xl p-4">
        <div class="text-xs text-gray-500">{{ c.label }}</div>
        <div class="text-lg font-semibold mt-1">{{ c.value }}</div>
      </div>
    </div>

    <div v-if="errorMsg" class="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
      {{ errorMsg }}
    </div>

    <div class="bg-white border rounded-xl overflow-x-auto">
      <table class="min-w-full text-sm">
        <thead class="bg-gray-50">
          <tr v-if="activeTab === 'ledger'">
            <th class="p-3 text-left">Outlet</th>
            <th class="p-3 text-left">Sale #</th>
            <th class="p-3 text-left">Item</th>
            <th class="p-3 text-left">Variant</th>
            <th class="p-3 text-right">Qty</th>
            <th class="p-3 text-right">Unit Price</th>
            <th class="p-3 text-left">Channel</th>
            <th class="p-3 text-left">Payment</th>
            <th class="p-3 text-right">Total</th>
            <th class="p-3 text-left">Created</th>
          </tr>

          <tr v-else-if="activeTab === 'recent_sales'">
            <th class="p-3 text-left">Outlet</th>
            <th class="p-3 text-left">Sale #</th>
            <th class="p-3 text-left">Customer</th>
            <th class="p-3 text-right">Items Sold</th>
            <th class="p-3 text-right">Total</th>
            <th class="p-3 text-right">Paid</th>
            <th class="p-3 text-left">Created</th>
          </tr>

          <tr v-else-if="activeTab === 'tax'">
            <th class="p-3 text-left">Sale #</th>
            <th class="p-3 text-left">Channel</th>
            <th class="p-3 text-left">Payment</th>
            <th class="p-3 text-right">Total</th>
            <th class="p-3 text-right">Tax</th>
            <th class="p-3 text-left">Created</th>
          </tr>

          <tr v-else-if="activeTab === 'discount'">
            <th class="p-3 text-left">Sale #</th>
            <th class="p-3 text-left">Channel</th>
            <th class="p-3 text-left">Payment</th>
            <th class="p-3 text-right">Total</th>
            <th class="p-3 text-right">Discount</th>
            <th class="p-3 text-left">Created</th>
          </tr>

          <tr v-else>
            <th class="p-3 text-left">Item</th>
            <th class="p-3 text-left" v-if="activeTab === 'item_by_variant' || activeTab === 'item_sold'">Variant</th>
            <th class="p-3 text-right">Qty</th>
            <th class="p-3 text-right">Unit Price</th>
            <th class="p-3 text-right">Total</th>
          </tr>
        </thead>

        <tbody>
          <tr v-if="!loading && (!rows || rows.length === 0)">
            <td
              class="p-4 text-gray-500"
              :colspan="activeTab === 'ledger' ? 10 : (activeTab === 'recent_sales' ? 7 : ((activeTab === 'tax' || activeTab === 'discount') ? 6 : 5))"
            >
              No data
            </td>
          </tr>

          <tr v-for="(r, idx) in rows" :key="idx" class="border-t hover:bg-gray-50">
            <template v-if="activeTab === 'ledger'">
              <td class="p-3">{{ r.outlet_code || '-' }}</td>
              <td class="p-3">
                <a class="text-blue-600 hover:underline" :href="`/sales/${r.sale_id}`">{{ saleShort8(r.sale_number) }}</a>
              </td>
              <td class="p-3">{{ r.item }}</td>
              <td class="p-3">{{ r.variant }}</td>
              <td class="p-3 text-right">{{ r.qty }}</td>
              <td class="p-3 text-right">Rp {{ money(r.unit_price) }}</td>
              <td class="p-3">{{ r.channel }}</td>
              <td class="p-3">{{ r.payment_method_name }}</td>
              <td class="p-3 text-right">Rp {{ money(r.total) }}</td>
              <td class="p-3">{{ r.created_at }}</td>
            </template>

            <template v-else-if="activeTab === 'recent_sales'">
              <td class="p-3">{{ r.outlet_code || '-' }}</td>
              <td class="p-3">
                <a class="text-blue-600 hover:underline" :href="`/sales/${r.sale_id}`">{{ saleShort8(r.sale_number) }}</a>
              </td>
              <td class="p-3">{{ r.customer_name }}</td>
              <td class="p-3 text-right">{{ r.items_sold }}</td>
              <td class="p-3 text-right">Rp {{ money(r.total) }}</td>
              <td class="p-3 text-right">Rp {{ money(r.paid) }}</td>
              <td class="p-3">{{ r.created_at }}</td>
            </template>

            <template v-else-if="activeTab === 'tax'">
              <td class="p-3">
                <a class="text-blue-600 hover:underline" :href="`/sales/${r.sale_id}`">{{ saleShort8(r.sale_number) }}</a>
              </td>
              <td class="p-3">{{ r.channel }}</td>
              <td class="p-3">{{ r.payment_method_name }}</td>
              <td class="p-3 text-right">Rp {{ money(r.total) }}</td>
              <td class="p-3 text-right">Rp {{ money(r.tax) }}</td>
              <td class="p-3">{{ r.created_at }}</td>
            </template>

            <template v-else-if="activeTab === 'discount'">
              <td class="p-3">
                <a class="text-blue-600 hover:underline" :href="`/sales/${r.sale_id}`">{{ saleShort8(r.sale_number) }}</a>
              </td>
              <td class="p-3">{{ r.channel }}</td>
              <td class="p-3">{{ r.payment_method_name }}</td>
              <td class="p-3 text-right">Rp {{ money(r.total) }}</td>
              <td class="p-3 text-right">Rp {{ money(r.discount) }}</td>
              <td class="p-3">{{ r.created_at }}</td>
            </template>

            <template v-else>
              <td class="p-3">{{ r.item_product || r.item }}</td>
              <td class="p-3" v-if="activeTab === 'item_by_variant' || activeTab === 'item_sold'">{{ r.variant }}</td>
              <td class="p-3 text-right">{{ r.qty }}</td>
              <td class="p-3 text-right">Rp {{ money(r.unit_price) }}</td>
              <td class="p-3 text-right">Rp {{ money(r.total) }}</td>
            </template>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="flex items-center justify-between">
      <div class="text-sm text-gray-500">Page {{ meta.current_page }} / {{ meta.last_page }} — Total {{ meta.total }}</div>
      <div class="flex gap-2">
        <button class="px-3 py-2 rounded-lg border bg-white disabled:opacity-50" :disabled="meta.current_page <= 1" @click="prev">
          Prev
        </button>
        <button
          class="px-3 py-2 rounded-lg border bg-white disabled:opacity-50"
          :disabled="meta.current_page >= meta.last_page"
          @click="next"
        >
          Next
        </button>
      </div>
    </div>
  </div>
</template>
