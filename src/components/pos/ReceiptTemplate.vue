<template>
  <div class="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm print:border-0 print:shadow-none print:p-0">
    <!-- HEADER PERUSAHAAN -->
    <div class="mt-1 text-md text-xs text-gray-500">PT. Bhinneka Karya Jaya Bersama</div>
    <div class="mt-1 text-md text-xs text-gray-500">
      Jl. Candi Penataran No. 43.-C, Kec. Mojolangu, Kel. Lowokwaru, Kota Malang, Jawa Timur
    </div>
    <div class="mt-1 text-md text-xs text-gray-500">NPWP : 41.740.089.2-652.000</div>

    <!-- TOP CENTER -->
    <div class="text-center">
      <img :src="logoUrl" alt="Logo" class="mx-auto h-10 w-auto object-contain mt-2" />

      <div class="text-lg font-extrabold text-gray-900">
        TOKO KOPI JAYA
      </div>

      <div class="mt-1 text-lg font-md text-gray-900">
        {{ data?.outlet?.name || '<<Nama Outlet>>' }}
      </div>

      <div class="mt-1 text-xs text-gray-600">
        {{ data?.outlet?.address || 'Jl. Nama Alamat Lengkap Outlet' }}
      </div>
    </div>

    <!-- META -->
    <div class="mt-4 text-xs text-gray-700 space-y-1">
      <div class="flex justify-between">
        <span>Receipt # {{ data?.sale_number || data?.invoice_no || '-' }}</span>
        <span class="font-mono">{{ dateTimeText }}</span>
      </div>

      <div class="flex justify-between">
        <span>Cashier</span>
        <span class="font-mono">{{ cashierText }}</span>
      </div>

      <div v-if="data?.bill_name" class="flex justify-between">
        <span>Customer</span>
        <span class="font-semibold">{{ data.bill_name }}</span>
      </div>
    </div>

    <div class="w-full border-t border-dashed border-gray-300 mt-3"></div>

    <!-- QUEUE -->
    <div class="mt-4 mb-4 text-center mt-2 font-bold text-gray-500">Antrian #</div>

    <!-- CHANNEL LABEL CENTERED -->
    <div class="relative my-4 flex justify-center">
      <div class="absolute inset-0 flex items-center" aria-hidden="true">
        <div class="w-full border-t border-dashed border-gray-300"></div>
      </div>
      <div class="relative bg-white px-3 text-xs font-extrabold text-gray-500">
        {{ channelText }}
      </div>
    </div>

    <!-- ITEMS -->
    <div class="space-y-2 text-xs text-gray-800">
      <div
        v-for="(it, idx) in (data?.items || [])"
        :key="it.id || idx"
        class="flex items-start justify-between gap-2"
      >
        <div class="min-w-0">
          <div class="font-medium text-gray-900">{{ it.product_name }}</div>
          <div class="text-[11px] text-gray-500 flex items-center gap-2">
            <span>{{ it.variant_name }}</span>
            <span
              v-if="it.channel"
              class="inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-extrabold"
              :class="
                String(it.channel).toUpperCase() === 'DINE_IN'
                  ? 'border-blue-200 bg-blue-50 text-blue-700'
                  : String(it.channel).toUpperCase() === 'TAKEAWAY'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-purple-200 bg-purple-50 text-purple-700'
              "
            >
              {{ String(it.channel).toUpperCase().replaceAll('_', ' ') }}
            </span>
          </div>
          <div class="text-[11px] text-gray-600">
            {{ it.qty }} x Rp {{ money(it.unit_price) }}
          </div>
        </div>

        <div class="shrink-0 font-semibold text-gray-900">
          Rp {{ money(it.line_total) }}
        </div>
      </div>
    </div>

    <div class="my-4 border-t border-dashed border-gray-300"></div>

    <!-- TOTALS -->
    <div class="space-y-1 text-xs text-gray-800">
      <div class="flex justify-between">
        <span>Subtotal</span>
        <span class="font-semibold">Rp {{ money(data?.subtotal) }}</span>
      </div>

      <div v-if="Number(data?.discount_amount || 0) > 0" class="flex justify-between">
        <span>{{ discountLineLabel }}</span>
        <span class="font-semibold">- Rp {{ money(data?.discount_amount) }}</span>
      </div>

      <div class="flex justify-between">
        <span>Total</span>
        <span class="font-semibold">Rp {{ money(data?.grand_total) }}</span>
      </div>

      <div class="flex justify-between">
        <span>Paid</span>
        <span>Rp {{ money(data?.paid_total) }}</span>
      </div>

      <div class="flex justify-between">
        <span>Change</span>
        <span>Rp {{ money(data?.change_total) }}</span>
      </div>
    </div>

    <div class="my-4 border-t border-dashed border-gray-300"></div>

    <!-- PAYMENT INFO -->
    <div class="text-xs text-gray-800">
      <div class="flex justify-between">
        <span>Payment</span>
        <span class="font-semibold">{{ paymentMethodNameComputed }}</span>
      </div>

      <div class="mt-1 flex justify-between">
        <span>Amount</span>
        <span>Rp {{ money(firstPayment?.amount || data?.paid_total || 0) }}</span>
      </div>

      <div v-if="firstPayment?.reference" class="mt-1 text-[11px] text-gray-500">
        Ref: <span class="font-mono">{{ firstPayment.reference }}</span>
      </div>
    </div>

    <!-- FOOTER -->
    <div class="mt-10 mb-2 text-center text-xs text-gray-500">========Thank you========</div>
    <div class="mt-1 text-center text-md text-xs text-gray-500">tokokopijaya.com</div>
    <div class="mt-1 text-center text-md text-xs text-gray-500">email : &lt;&lt;'keterangan'&gt;&gt;</div>
    <div class="mt-1 text-center text-md text-xs text-gray-500">IG / Tiktok : &lt;&lt;'keterangan'&gt;&gt;</div>
  </div>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  data: { type: Object, required: true }, // sale / receipt object
  logoUrl: { type: String, default: "/logo.png" },
  // biar bisa dipakai di print page (yang punya method lookup) maupun modal (yang sudah ada name)
  paymentMethodName: { type: String, default: "" },
  // text datetime sudah jadi (print page pakai formatDateTime helper)
  dateTimeText: { type: String, default: "" },
  cashierText: { type: String, default: "" },
});

const firstPayment = computed(() => (props.data?.payments || [])[0] || null);

const channelText = computed(() => {
  const ch = String(props.data?.channel || "").toUpperCase();
  if (!ch) return "-";
  if (ch === 'MIXED') return 'DINE IN + TAKEAWAY';
  return ch.replaceAll("_", " ");
});

function money(n) {
  return Number(n || 0).toLocaleString("id-ID");
}

const discountLineLabel = computed(() => {
  const s = props.data || {};
  const t = String(s.discount_type || "NONE").toUpperCase();
  const v = Number(s.discount_value || 0);
  const reason = s.discount_reason ? String(s.discount_reason) : null;
  const reasonLabel = reason ? ` (${reason.charAt(0).toUpperCase()}${reason.slice(1)})` : "";

  if (t === "PERCENT" && v > 0) return `Discount${reasonLabel} ${Math.max(0, Math.min(100, v))}%`;
  if (t === "FIXED" && v > 0) return `Discount${reasonLabel}`;
  return `Discount${reasonLabel}`;
});

const paymentMethodNameComputed = computed(() => {
  // print page: props.paymentMethodName terisi dari lookup API
  if (props.paymentMethodName) return props.paymentMethodName;

  // modal: biasanya sudah ada receipt.payment_method_name
  return props.data?.payment_method_name || "-";
});
</script>
