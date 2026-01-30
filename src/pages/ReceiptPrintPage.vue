<template>
  <div class="mx-auto w-full max-w-md">
    <div class="no-print mb-4 flex items-center justify-between">
      <RouterLink
        :to="backTo"
        class="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
      >
        Back
      </RouterLink>

      <button
        class="rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white hover:bg-gray-800"
        @click="printNow"
      >
        Print
      </button>
    </div>

    <div
      v-if="banner"
      class="no-print mb-4 rounded-lg border p-3 text-sm"
      :class="banner.type === 'error'
        ? 'border-red-200 bg-red-50 text-red-700'
        : 'border-green-200 bg-green-50 text-green-700'"
    >
      {{ banner.message }}
    </div>

    <!-- ✅ RECEIPT CARD (SAMA DENGAN MODAL) -->
    <div class="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm print:border-0 print:shadow-none print:p-0">
      <!-- TOP HEADER CENTER -->
       <div class="mt-1 text-md text-xs text-gray-500">PT. Bhinneka Karya Jaya Bersama</div>
      <div class="mt-1 text-md text-xs text-gray-500">Jl. Candi Penataran No. 43.-C, Kec. Mojolangu, Kel. Lowokwaru, Kota Malang, Jawa Timur</div>
      <div class="mt-1 text-md text-xs text-gray-500">NPWP : 41.740.089.2-652.000</div>
      <div class="text-center">
        <img :src="logoUrl" alt="Logo" class="mx-auto h-10 w-auto object-contain mt-2" />
      <div class=" text-lg font-extrabold text-gray-900">
          TOKO KOPI JAYA
        </div>
        <div class="mt-1 text-lg font-md text-gray-900">
          {{ sale?.outlet?.name || sale?.outlet_name || 'Nama Outlet' }}
        </div>
        <div class="mt-1 text-xs text-gray-600">
          {{ sale?.outlet?.address || sale?.outlet_address || '' }}
        </div>
      

        
      </div>

      <div class="mt-4 text-xs text-gray-700 space-y-1">
        <div class="flex justify-between">
          <span>Receipt # {{ receiptNoShort }}</span>
          <span class="font-mono">{{ dateTimeText }}</span>
        </div>
        <div class="flex justify-between">
          <span>Cashier</span>
          <span class="font-mono">{{ cashierText }}</span>
        </div>

        <div v-if="sale.bill_name" class="flex justify-between">
          <span>Customer</span>
          <span class="font-semibold">{{ sale.bill_name }}</span>
        </div>
      </div>
 <div class="w-full border-t border-dashed border-gray-300"></div>
      <div class="mt-4 mb-4 text-center mt-2 font-bold text-gray-500">Antrian #  {{ receiptNo }}</div>
      <!-- ✅ Channel label di tengah garis (SAMA DENGAN MODAL) -->
      <div class="relative my-4 flex justify-center">
        <div class="absolute inset-0 flex items-center" aria-hidden="true">
          <div class="w-full border-t border-dashed border-gray-300"></div>
        </div>
        <div class="relative bg-white px-3 text-xs font-extrabold text-gray-500">
          {{ channelText }}
        </div>
      </div>

      <div class="space-y-2 text-xs text-gray-800">
        <div
          v-for="(it, idx) in (sale.items || [])"
          :key="it.id || idx"
          class="flex items-start justify-between gap-2"
        >
          <div class="min-w-0">
            <div class="font-medium text-gray-900">{{ it.product_name }} <span v-if="String(it.channel||'').toUpperCase()==='TAKEAWAY'" class="ml-1 text-[10px] text-black font-semibold">TAKEAWAY</span></div>
            <div class="text-[11px] text-gray-500">{{ it.variant_name }}</div>
            <div class="text-[11px] text-gray-600">
              {{ it.qty }} x Rp {{ money(it.unit_price) }}
            </div>
            <!-- PATCH12-RECEIPT-NOTE: show item note like ReceiptModal -->
            <div v-if="it.note" class="text-[11px] text-gray-700 italic">
              Note: {{ it.note }}
            </div>
          </div>
          <div class="shrink-0 font-semibold text-gray-900">
            Rp {{ money(it.line_total) }}
          </div>
        </div>
      </div>

      <div class="my-4 border-t border-dashed border-gray-300"></div>

      <div class="space-y-1 text-xs text-gray-800">
        <div class="flex justify-between">
          <span>Subtotal</span>
          <span class="font-semibold">Rp {{ money(sale.subtotal) }}</span>
        </div>

        <div v-if="Number(sale.discount_amount || 0) > 0" class="flex justify-between">
          <span>{{ discountLineLabel }}</span>
          <span class="font-semibold">- Rp {{ money(sale.discount_amount) }}</span>
        </div>

        <div class="flex justify-between">
          <span>{{ taxLineLabel }}</span>
          <span class="font-semibold">Rp {{ money(taxAmount) }}</span>
        </div>

        <div class="flex justify-between">
          <span>Total</span>
          <span class="font-semibold">Rp {{ money(sale.grand_total) }}</span>
        </div>

        <div class="flex justify-between">
          <span>Paid</span>
          <span>Rp {{ money(sale.paid_total) }}</span>
        </div>

        <div class="flex justify-between">
          <span>Change</span>
          <span>Rp {{ money(sale.change_total) }}</span>
        </div>
      </div>

      <div class="my-4 border-t border-dashed border-gray-300"></div>

      <div class="text-xs text-gray-800">
        <div class="flex justify-between">
          <span>Payment</span>
          <span class="font-semibold">{{ paymentMethodName }}</span>
        </div>
        <div class="mt-1 flex justify-between">
          <span>Amount</span>
          <span>Rp {{ money(firstPayment?.amount || sale.paid_total || 0) }}</span>
        </div>
        <div v-if="firstPayment?.reference" class="mt-1 text-[11px] text-gray-500">
          Ref: <span class="font-mono">{{ firstPayment.reference }}</span>
        </div>
      </div>

      <div class="mt-10 mb-2 text-center text-xs text-gray-500">========Thank you========</div>
      <div class="mt-1 text-center text-md text-xs text-gray-500">tokokopijaya.com</div>
      <div class="mt-1 text-center text-md text-xs text-gray-500">email : <<'keterangan'>></div>
      <div class="mt-1 text-center text-md text-xs text-gray-500">IG / Tiktok : <<'keterangan'>></div>
      
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useRoute, RouterLink } from "vue-router";
import { api, extractApiError } from "../lib/api";
import { formatDateTime } from "../lib/datetime";

const receiptNoShort = computed(() => {
  const raw = String(sale.value?.sale_number || sale.value?.invoice_no || '')
  if (!raw) return '-'
  return raw.slice(-8)
})

const receiptNo = computed(() => {
  const raw = String(sale.value?.sale_number || sale.value?.invoice_no || '')
  const m = raw.match(/(\d{3})(?!.*\d)/) // ambil 3 digit terakhir
  return m ? m[1] : '-'
})

const route = useRoute();
const id = computed(() => String(route.params.id || ""));

const backTo = computed(() => {
  const from = String(route.query?.from || "");
  if (from === "sale" && id.value) return { name: "sale-detail", params: { id: id.value } };
  return { name: "cashier-pos" };
});

const banner = ref(null);
const sale = ref({ items: [], payments: [] });
const paymentMethodName = ref("-");

const logoUrl = "/logo.png";

const firstPayment = computed(() => (sale.value?.payments || [])[0] || null);

function setBanner(type, message) {
  banner.value = { type, message };
  window.clearTimeout(setBanner._t);
  setBanner._t = window.setTimeout(() => (banner.value = null), 2500);
}

function money(n) {
  return Number(n || 0).toLocaleString("id-ID");
}

async function resolvePaymentMethodName(paymentMethodId) {
  if (!paymentMethodId) {
    paymentMethodName.value = "-";
    return;
  }
  try {
    const res = await api.get(`/payment-methods/${paymentMethodId}`);
    paymentMethodName.value = res?.data?.data?.name || "-";
  } catch {
    paymentMethodName.value = paymentMethodId;
  }
}

async function load() {
  try {
    const res = await api.get(`/sales/${id.value}`);
    sale.value = res?.data?.data || {};
    await resolvePaymentMethodName(firstPayment.value?.payment_method_id);
  } catch (err) {
    const e = extractApiError(err);
    setBanner("error", e.message);
  }
}

function printNow() {
  window.print();
}

const channelText = computed(() => {
  const ch = String(sale.value?.channel || "").toUpperCase();
  return ch ? ch.replaceAll("_", " ") : "-";
});

const cashierText = computed(() => {
  return sale.value?.cashier?.name || sale.value?.cashier_name || "Nama Kasir";
});

const dateTimeText = computed(() => {
  // pake helper datetime yang sudah ada
  const tz = sale.value?.outlet?.timezone || "Asia/Jakarta";
  const raw = sale.value?.created_at || sale.value?.paid_at || sale.value?.timestamp || null;
  return formatDateTime(raw, { timeZone: tz });
});

const discountLineLabel = computed(() => {
  const s = sale.value || {};
  const t = String(s.discount_type || "NONE").toUpperCase();
  const v = Number(s.discount_value || 0);
  const reason = s.discount_reason ? String(s.discount_reason) : null;
  const reasonLabel = reason ? ` (${reason.charAt(0).toUpperCase()}${reason.slice(1)})` : "";

  if (t === "PERCENT" && v > 0) return `Discount${reasonLabel} ${Math.max(0, Math.min(100, v))}%`;
  if (t === "FIXED" && v > 0) return `Discount${reasonLabel}`;
  return `Discount${reasonLabel}`;
});

const taxLineLabel = computed(() => {
  const s = sale.value || {};
  const name = String(s.tax_name || s.tax_name_snapshot || '').trim() || 'Tax (PB1)'
  const pct = Number(s.tax_percent || s.tax_percent_snapshot || 0)
  if (!pct) return name
  return `${name} (${pct}%)`
});

const taxAmount = computed(() => {
  const s = sale.value || {};
  return Number(s.tax_total || s.tax_amount || 0)
})

onMounted(async () => {
  await load();
  // PATCH-PRINT-QUEUE-01: auto print when opened by print queue
  const auto = String(route.query?.auto || '')
  if (auto === '1' || auto.toLowerCase() === 'true') {
    setTimeout(() => window.print(), 250)
  }
});
</script>

<style scoped>
@media print {
  .no-print {
    display: none !important;
  }
  body {
    background: white !important;
  }
}
</style>
