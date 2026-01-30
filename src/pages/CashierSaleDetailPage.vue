<template>
  <!-- Cashier Sale Detail (ringkas) -->
  <div class="h-full overflow-y-auto overscroll-contain bg-gray-100">
    <div class="min-h-full pb-[calc(4rem+env(safe-area-inset-bottom))]">
      <div class="mx-auto w-full max-w-3xl px-3 py-4 sm:px-4 sm:py-5">
        <div class="space-y-4">

          <!-- Top bar -->
          <div class="rounded-xl border border-gray-200 bg-white overflow-hidden">
            <div class="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between gap-3">
              <div class="min-w-0">
                <div class="text-base font-extrabold tracking-tight text-gray-900">
                  Sale Detail
                </div>
                <div class="mt-0.5 text-xs text-gray-500 truncate">
                  {{ sale?.sale_number || sale?.invoice_no || '-' }} • {{ channelText }} • {{ dateTimeText }}
                </div>
              </div>

              <RouterLink
                :to="{ name: 'cashier-sales' }"
                class="h-10 inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white px-3
                       text-xs font-extrabold text-gray-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700
                       active:scale-[0.99] transition-colors"
              >
                Back
              </RouterLink>
            </div>

            <div
              v-if="banner"
              class="m-4 rounded-lg border px-3 py-2 text-sm font-semibold"
              :class="banner.type === 'error'
                ? 'border-red-200 bg-red-50 text-red-700'
                : 'border-green-200 bg-green-50 text-green-700'"
            >
              {{ banner.message }}
            </div>

            <!-- quick meta -->
            <div class="p-4">
              <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div class="rounded-xl border border-gray-200 bg-white p-3">
                  <div class="text-[11px] font-extrabold uppercase text-gray-500">Outlet</div>
                  <div class="mt-1 text-sm font-extrabold text-gray-900">
                    {{ sale?.outlet?.name || '-' }}
                  </div>
                  <div class="mt-1 text-xs text-gray-600">
                    Cashier: <span class="font-bold">{{ cashierText }}</span>
                  </div>
                  <div v-if="sale?.bill_name" class="mt-1 text-xs text-gray-600">
                    Customer: <span class="font-bold">{{ sale.bill_name }}</span>
                  </div>
                </div>

                <div class="rounded-xl border border-gray-200 bg-white p-3">
                  <div class="text-[11px] font-extrabold uppercase text-gray-500">Payment</div>
                  <div class="mt-1 text-sm font-extrabold text-gray-900">
                    {{ paymentMethodName }}
                  </div>
                  <div class="mt-1 text-xs text-gray-600">
                    Paid: <span class="font-bold">Rp {{ money(sale?.paid_total) }}</span>
                  </div>
                  <div class="mt-1 text-xs text-gray-600">
                    Change: <span class="font-bold">Rp {{ money(sale?.change_total) }}</span>
                  </div>
                </div>
              </div>

              <!-- primary actions -->
              <div class="mt-4 grid grid-cols-2 gap-2">
                <RouterLink
                  :to="{ name: 'receipt-print', params: { id } }"
                  class="min-h-[44px] h-12 rounded-xl bg-gray-900 text-white font-extrabold
                         flex items-center justify-center hover:bg-gray-800 active:scale-[0.99] transition-colors"
                >
                  Print Receipt
                </RouterLink>

                <RouterLink
                  :to="{ name: 'kitchen-print', params: { id } }"
                  class="min-h-[44px] h-12 rounded-xl bg-blue-600 text-white font-extrabold
                         flex items-center justify-center hover:bg-blue-700 active:scale-[0.99] transition-colors"
                >
                  Print Kitchen
                </RouterLink>
              </div>

              <!-- secondary actions -->
              <div class="mt-2 grid grid-cols-3 gap-2">
                <RouterLink
                  :to="{ name: 'bar-print', params: { id }, query: { from: 'cashier-sale' } }"
                  class="min-h-[44px] h-11 rounded-xl border border-gray-200 bg-white text-gray-900 font-extrabold
                         flex items-center justify-center hover:bg-gray-50 active:scale-[0.99] transition-colors"
                >
                  Print Bar
                </RouterLink>

                <RouterLink
                  :to="{ name: 'table-print', params: { id }, query: { from: 'cashier-sale' } }"
                  class="min-h-[44px] h-11 rounded-xl border border-gray-200 bg-white text-gray-900 font-extrabold
                         flex items-center justify-center hover:bg-gray-50 active:scale-[0.99] transition-colors"
                >
                  Print Table
                </RouterLink>

                <button
                  type="button"
                  class="min-h-[44px] h-11 rounded-xl bg-red-600 text-white font-extrabold
                         flex items-center justify-center hover:bg-red-700 active:scale-[0.99] transition-colors disabled:opacity-60"
                  :disabled="cancelReq.loading"
                  @click="openCancelModal"
                >
                  Request Cancel
                </button>
              </div>
            </div>
          </div>

          <!-- items -->
          <div class="rounded-xl border border-gray-200 bg-white overflow-hidden">
            <div class="px-4 py-3 bg-gray-50 border-b border-gray-200">
              <div class="text-sm font-extrabold text-gray-900">Items</div>
              <div class="mt-0.5 text-xs text-gray-500">
                {{ (sale?.items || []).length }} item(s)
              </div>
            </div>

            <div class="p-4">
              <div v-if="loading" class="text-sm text-gray-600">Loading...</div>
              <div v-else-if="(sale?.items || []).length === 0" class="text-sm text-gray-500">No items.</div>

              <div v-else class="divide-y divide-gray-100 rounded-lg border border-gray-200 overflow-hidden">
                <div
                  v-for="(it, idx) in (sale.items || [])"
                  :key="it.id || idx"
                  class="px-3 py-3 bg-white"
                >
                  <div class="flex items-start justify-between gap-3">
                    <div class="min-w-0">
                      <div class="text-sm font-extrabold text-gray-900 truncate">
                        {{ it.product_name }}
                      </div>
                      <div class="text-xs text-gray-500 truncate">
                        {{ it.variant_name }}
                        <span
                          v-if="it.note"
                          class="ml-2 inline-flex items-center rounded-md border border-amber-200 bg-amber-50 px-1.5 py-0.5
                                 text-[11px] font-bold text-amber-700"
                          :title="it.note"
                        >
                          {{ it.note }}
                        </span>
                      </div>
                      <div class="mt-1 text-[11px] text-gray-600">
                        {{ it.qty }} x Rp {{ money(it.unit_price) }}
                      </div>
                    </div>

                    <div class="shrink-0 text-right">
                      <div class="text-xs font-extrabold text-gray-900">
                        Rp {{ money(it.line_total) }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="mt-4 rounded-xl border border-gray-200 bg-white p-3">
                <div class="space-y-1 text-sm">
                  <div class="flex justify-between">
                    <span class="text-gray-600">Subtotal</span>
                    <span class="font-extrabold text-gray-900">Rp {{ money(sale?.subtotal) }}</span>
                  </div>

                  <div v-if="Number(sale?.discount_amount || 0) > 0" class="flex justify-between">
                    <span class="text-gray-600">Discount</span>
                    <span class="font-extrabold text-gray-900">- Rp {{ money(sale?.discount_amount) }}</span>
                  </div>

                  <div class="h-px bg-gray-200 my-2"></div>

                  <div class="flex justify-between text-base">
                    <span class="font-extrabold text-gray-900">Total</span>
                    <span class="font-extrabold text-gray-900">Rp {{ money(sale?.grand_total) }}</span>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  </div>

  <!-- Cancel request modal -->
  <div v-if="cancelReq.open" class="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
    <div class="w-full max-w-lg rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div class="flex items-center justify-between border-b border-gray-200 px-5 py-4">
        <h3 class="text-sm font-semibold text-gray-900">Request Cancel Bill</h3>
        <button class="rounded-lg p-2 text-gray-600 hover:bg-gray-100" @click="closeCancelModal" aria-label="Close">
          ✕
        </button>
      </div>
      <div class="px-5 py-4">
        <div class="text-xs text-gray-500">Invoice</div>
        <div class="text-sm font-extrabold text-gray-900">{{ sale?.sale_number || sale?.invoice_no || '-' }}</div>

        <div class="mt-4">
          <label class="mb-1 block text-xs font-extrabold text-gray-700">Alasan cancel</label>
          <textarea
            v-model.trim="cancelReq.reason"
            rows="4"
            class="w-full rounded-xl border border-gray-300 bg-gray-50 p-3 text-sm text-gray-900 focus:border-gray-900 focus:ring-gray-900"
            placeholder="Contoh: salah input item / customer cancel / dll"
          ></textarea>
          <p v-if="cancelReq.error" class="mt-2 text-sm text-red-600">{{ cancelReq.error }}</p>
        </div>
      </div>
      <div class="flex items-center justify-end gap-2 border-t border-gray-200 px-5 py-4">
        <button class="btn" type="button" @click="closeCancelModal">Batal</button>
        <button
          class="btn btn-danger"
          type="button"
          :disabled="cancelReq.loading"
          @click="submitCancelRequest"
        >
          {{ cancelReq.loading ? 'Mengirim...' : 'Kirim Request' }}
        </button>
      </div>
    </div>
  </div>

  <!-- Request Cancel Modal -->
  <div v-if="cancelReq.open" class="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
    <div class="w-full max-w-lg rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div class="flex items-center justify-between border-b border-gray-200 px-5 py-4">
        <h3 class="text-sm font-semibold text-gray-900">Request Cancel</h3>
        <button class="rounded-lg p-2 text-gray-600 hover:bg-gray-100" @click="closeCancelModal" aria-label="Close">
          ✕
        </button>
      </div>

      <div class="px-5 py-4">
        <div class="text-xs text-gray-500">Invoice</div>
        <div class="text-sm font-extrabold text-gray-900">{{ sale?.sale_number || sale?.invoice_no || '-' }}</div>
        <div class="mt-3">
          <label class="mb-1 block text-sm font-semibold text-gray-700">Alasan</label>
          <textarea
            v-model.trim="cancelReq.reason"
            rows="4"
            class="block w-full rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm text-gray-900 focus:border-gray-900 focus:ring-gray-900"
            placeholder="Contoh: salah input item / customer batal"
          />
          <p v-if="cancelReq.error" class="mt-2 text-sm text-red-700">{{ cancelReq.error }}</p>
        </div>
      </div>

      <div class="flex items-center justify-end gap-2 border-t border-gray-200 px-5 py-4">
        <button class="h-10 rounded-xl border border-gray-200 bg-white px-4 text-sm font-extrabold text-gray-700 hover:bg-gray-50" @click="closeCancelModal">
          Batal
        </button>
        <button
          class="h-10 rounded-xl bg-red-600 px-4 text-sm font-extrabold text-white hover:bg-red-700 disabled:opacity-60"
          :disabled="cancelReq.loading || !cancelReq.reason"
          @click="submitCancelRequest"
        >
          {{ cancelReq.loading ? 'Mengirim...' : 'Kirim Request' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { api, extractApiError } from "../lib/api";
import { formatDateTime } from "../lib/datetime";

const route = useRoute();
const id = computed(() => String(route.params.id || ""));

const loading = ref(false);
const banner = ref(null);

const sale = ref({ items: [], payments: [] });
const paymentMethodName = ref("-");

const cancelReq = ref({
  open: false,
  loading: false,
  reason: '',
  error: '',
})

function openCancelModal() {
  cancelReq.value.open = true
  cancelReq.value.reason = ''
  cancelReq.value.error = ''
}

function closeCancelModal() {
  cancelReq.value.open = false
  cancelReq.value.loading = false
  cancelReq.value.error = ''
}

function setBanner(type, message) {
  banner.value = { type, message };
  window.clearTimeout(setBanner._t);
  setBanner._t = window.setTimeout(() => (banner.value = null), 2500);
}

function money(n) {
  return Number(n || 0).toLocaleString("id-ID");
}

const channelText = computed(() => {
  const ch = String(sale.value?.channel || "").toUpperCase();
  return ch ? ch.replaceAll("_", " ") : "-";
});

const cashierText = computed(() => {
  return sale.value?.cashier?.name || sale.value?.cashier_name || "Nama Kasir";
});

const dateTimeText = computed(() => {
  const tz = sale.value?.outlet?.timezone || "Asia/Jakarta";
  const raw = sale.value?.created_at || sale.value?.paid_at || sale.value?.timestamp || null;
  return formatDateTime(raw, { timeZone: tz });
});

const firstPayment = computed(() => (sale.value?.payments || [])[0] || null);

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
  loading.value = true;
  banner.value = null;

  try {
    const res = await api.get(`/sales/${id.value}`);
    sale.value = res?.data?.data || {};
    await resolvePaymentMethodName(firstPayment.value?.payment_method_id);
  } catch (err) {
    const e = extractApiError(err);
    setBanner("error", e.message);
  } finally {
    loading.value = false;
  }
}

async function submitCancelRequest() {
  if (!id.value) return
  cancelReq.value.loading = true
  cancelReq.value.error = ''
  try {
    await api.post(`/sales/${id.value}/cancel-requests`, { reason: cancelReq.value.reason })
    closeCancelModal()
    setBanner('success', 'Request cancel terkirim')
    await load()
  } catch (err) {
    const e = extractApiError(err)
    cancelReq.value.error = e.message
  } finally {
    cancelReq.value.loading = false
  }
}

onMounted(load);
</script>
