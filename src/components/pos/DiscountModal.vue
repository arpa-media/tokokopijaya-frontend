<template>
  <div v-if="cart.ui.discount.open" class="fixed inset-0 z-50">
    <div class="absolute inset-0 bg-black/40" @click="cart.closeDiscount()"></div>

    <div class="absolute inset-x-0 bottom-0 md:inset-0 md:flex md:items-center md:justify-center">
      <div
        class="bg-white w-full md:w-[600px] rounded-t-2xl md:rounded-2xl shadow-2xl border border-gray-200 overflow-hidden
               max-h-[calc(100vh-64px-env(safe-area-inset-bottom))] md:max-h-[calc(100vh-48px)]"
      >
        <!-- Header -->
        <div class="px-4 py-3 border-b bg-gray-50 flex items-center justify-between">
          <button
            class="h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm font-bold text-gray-700
                   hover:bg-gray-50 active:scale-[0.99]"
            @click="cart.closeDiscount()"
          >
            Close
          </button>

          <div class="text-center">
            <div class="font-extrabold text-base tracking-tight">Discount</div>
            <div class="text-xs text-gray-500">
              {{ hasPackagesSelected ? 'Paket discount (multiple)' : 'Apply cart-level discount' }}
            </div>
          </div>

          <div class="w-[84px]"></div>
        </div>

        <!-- Body -->
        <div class="p-4 space-y-4 overflow-auto bg-gray-50">
          <!-- Type segmented (manual discount) -->
          <div class="rounded-xl border border-gray-200 bg-white p-2" :class="hasPackagesSelected ? 'opacity-60' : ''">
            <div class="grid grid-cols-3 gap-2">
              <button
                class="min-h-[44px] h-11 rounded-xl font-extrabold border active:scale-[0.99] transition-colors"
                :class="type === 'NONE'
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-white border-gray-200 text-gray-800 hover:bg-blue-50 hover:border-blue-300'"
                @click="setType('NONE')"
                :disabled="hasPackagesSelected"
              >
                None
              </button>

              <button
                class="min-h-[44px] h-11 rounded-xl font-extrabold border active:scale-[0.99] transition-colors"
                :class="type === 'PERCENT'
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-white border-gray-200 text-gray-800 hover:bg-blue-50 hover:border-blue-300'"
                @click="setType('PERCENT')"
                :disabled="hasPackagesSelected"
              >
                %
              </button>

              <button
                class="min-h-[44px] h-11 rounded-xl font-extrabold border active:scale-[0.99] transition-colors"
                :class="type === 'FIXED'
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-white border-gray-200 text-gray-800 hover:bg-blue-50 hover:border-blue-300'"
                @click="setType('FIXED')"
                :disabled="hasPackagesSelected"
              >
                Rp
              </button>
            </div>
          </div>

          <!-- Paket Discount (dari Admin) - bisa lebih dari 1 -->
          <div v-if="packages.length" class="rounded-xl border border-gray-200 bg-white p-3">
            <div class="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Paket Discount
            </div>
            <div class="mt-2 flex flex-wrap gap-2">
              <button
                v-for="pkg in packages"
                :key="pkg.id"
                type="button"
                class="min-h-[44px] h-11 rounded-xl border px-3 font-extrabold active:scale-[0.99] transition-colors"
                :class="selectedPackageIds.includes(String(pkg.id))
                  ? 'bg-gray-900 text-white border-gray-900 shadow-sm'
                  : 'bg-white border-gray-200 text-gray-800 hover:bg-gray-50'"
                @click="togglePackage(pkg)"
              >
                {{ pkg.code }}
              </button>
            </div>

            <div v-if="hasPackagesSelected" class="mt-2 text-xs text-gray-600">
              Selected:
              <span class="font-semibold">{{ selectedPackageIds.join(', ') }}</span>
            </div>

            <div v-else class="mt-2 text-xs text-gray-500">
              Pilih satu atau lebih paket discount (bisa gabungan).
            </div>
          </div>

          <!-- Value (manual) -->
          <div v-if="type !== 'NONE'" class="rounded-xl border border-gray-200 bg-white p-3">
            <label class="text-sm font-extrabold text-gray-900">Value</label>
            <input
              v-model="value"
              :disabled="hasPackagesSelected"
              inputmode="numeric"
              class="mt-2 min-h-[44px] h-12 w-full rounded-lg border border-gray-200 px-3 text-lg font-extrabold
                     focus:outline-none focus:ring-2 focus:ring-blue-200"
              placeholder="0"
            />
            <div class="text-xs text-gray-500 mt-2">
              {{ type === 'PERCENT' ? '0 - 100' : 'in Rupiah' }}
            </div>
            <div v-if="hasPackagesSelected" class="text-xs text-amber-700 mt-2">
              Manual discount nonaktif karena ada paket discount terpilih.
            </div>
          </div>

          <!-- Reason (manual only) -->
          <div v-if="type !== 'NONE' && !hasPackagesSelected" class="rounded-xl border border-gray-200 bg-white overflow-hidden">
            <button
              class="w-full px-3 py-3 flex items-center justify-between text-left"
              @click="showReason = !showReason"
              type="button"
            >
              <div>
                <div class="text-sm font-extrabold text-gray-900">Reason</div>
                <div class="text-xs text-gray-500">
                  Optional. If discount type is <span class="font-semibold">None</span>, reason will be cleared.
                </div>
              </div>

              <div class="shrink-0 text-xs font-bold text-gray-600">
                {{ showReason ? 'Hide' : 'Show' }}
              </div>
            </button>

            <div v-if="showReason" class="px-3 pb-3">
              <div class="grid grid-cols-3 gap-2">
                <button
                  class="min-h-[44px] h-11 rounded-xl border font-extrabold active:scale-[0.99] transition-colors"
                  :class="reason === 'member'
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                    : 'bg-white border-gray-200 hover:bg-blue-50 hover:border-blue-300 text-gray-800'"
                  @click="toggleReason('member')"
                  type="button"
                >
                  Member
                </button>

                <button
                  class="min-h-[44px] h-11 rounded-xl border font-extrabold active:scale-[0.99] transition-colors"
                  :class="reason === 'promo'
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                    : 'bg-white border-gray-200 hover:bg-blue-50 hover:border-blue-300 text-gray-800'"
                  @click="toggleReason('promo')"
                  type="button"
                >
                  Promo
                </button>

                <button
                  class="min-h-[44px] h-11 rounded-xl border font-extrabold active:scale-[0.99] transition-colors"
                  :class="reason === 'squad'
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                    : 'bg-white border-gray-200 hover:bg-blue-50 hover:border-blue-300 text-gray-800'"
                  @click="toggleReason('squad')"
                  type="button"
                >
                  Squad
                </button>
              </div>
            </div>
          </div>

          <!-- Preview -->
          <div class="rounded-xl border border-gray-200 bg-white p-3 text-sm">
            <div class="flex justify-between">
              <span class="text-gray-600">Subtotal</span>
              <span class="font-extrabold text-gray-900">Rp {{ formatRp(cart.subtotal) }}</span>
            </div>
            <div class="flex justify-between mt-1">
              <span class="text-gray-600">{{ previewDiscountLabel }}</span>
              <span class="font-extrabold text-gray-900">- Rp {{ formatRp(previewDiscountAmount) }}</span>
            </div>
            <div class="h-px bg-gray-200 my-2"></div>
            <div class="flex justify-between text-base">
              <span class="font-extrabold text-gray-900">Total</span>
              <span class="font-extrabold text-gray-900">Rp {{ formatRp(previewTotal) }}</span>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="shrink-0 p-4 border-t bg-white flex gap-2">
          <button
            class="min-h-[44px] h-12 flex-1 rounded-xl border border-gray-200 bg-white font-extrabold
                   hover:bg-gray-50 active:scale-[0.99]"
            @click="reset()"
          >
            Reset
          </button>
          <button
            class="min-h-[44px] h-12 flex-1 rounded-xl bg-blue-600 text-white font-extrabold
                   hover:bg-blue-700 active:scale-[0.99]"
            @click="apply()"
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useCartStore, formatRp } from '@/stores/cartStore'

const cart = useCartStore()

const packages = computed(() => (Array.isArray(cart.discountPackages) ? cart.discountPackages : []))
const selectedPackageIds = computed(() =>
  (Array.isArray(cart.appliedDiscountPackages) ? cart.appliedDiscountPackages : []).map((x) => String(x?.id)).filter(Boolean)
)
const hasPackagesSelected = computed(() => selectedPackageIds.value.length > 0)

const type = ref(cart.discount.type || 'NONE')
const value = ref(String(cart.discount.value || 0))
const reason = ref(cart.discount.reason || null)

const showReason = ref(false)

watch(
  () => cart.ui.discount.open,
  async (open) => {
    if (!open) return
    if (!packages.value.length && cart.loadDiscountPackages) {
      await cart.loadDiscountPackages()
    }
    type.value = cart.discount.type || 'NONE'
    value.value = String(cart.discount.value || 0)
    reason.value = cart.discount.reason || null
    showReason.value = !!cart.discount.reason && !hasPackagesSelected.value
  }
)

watch(
  () => type.value,
  (t) => {
    if (t === 'NONE') {
      value.value = '0'
      reason.value = null
      showReason.value = false
    }
  }
)

const numericValue = computed(() => {
  const n = parseInt(String(value.value || '0').replace(/[^\d]/g, ''), 10)
  return Number.isFinite(n) ? n : 0
})

const previewDiscountAmount = computed(() => {
  if (hasPackagesSelected.value) {
    return Number(cart.discount_amount || 0)
  }

  const sub = cart.subtotal
  if (type.value === 'NONE') return 0
  if (type.value === 'PERCENT') {
    const pct = Math.max(0, Math.min(100, numericValue.value))
    return Math.floor((sub * pct) / 100)
  }
  return Math.max(0, Math.min(sub, numericValue.value))
})

const previewDiscountLabel = computed(() => {
  if (hasPackagesSelected.value) {
    const codes = (Array.isArray(cart.appliedDiscountPackages) ? cart.appliedDiscountPackages : [])
      .map((x) => String(x?.code || '').trim())
      .filter(Boolean)
    return codes.length ? `Discount (${codes.join('+')})` : 'Discount (Packages)'
  }

  const r = reason.value ? ` (${reason.value.charAt(0).toUpperCase()}${reason.value.slice(1)})` : ''
  if (type.value === 'PERCENT') return `Discount${r} ${Math.max(0, Math.min(100, numericValue.value))}%`
  if (type.value === 'FIXED') return `Discount${r}`
  return `Discount${r}`
})

const previewTotal = computed(() => {
  const d = Math.min(cart.subtotal, previewDiscountAmount.value)
  return Math.max(0, cart.subtotal - d + cart.tax_amount)
})

function setType(t) {
  if (hasPackagesSelected.value) return
  type.value = t
}

function togglePackage(pkg) {
  cart.toggleDiscountPackage?.(pkg)
  // When packages are selected, keep manual view in NONE to avoid confusion
  if (hasPackagesSelected.value) {
    type.value = 'NONE'
    value.value = '0'
    reason.value = null
    showReason.value = false
  }
}

function toggleReason(r) {
  if (!['member', 'promo', 'squad'].includes(r)) return
  if (type.value === 'NONE' || hasPackagesSelected.value) {
    reason.value = null
    return
  }
  reason.value = reason.value === r ? null : r
}

function reset() {
  cart.clearDiscountPackages?.()
  type.value = 'NONE'
  value.value = '0'
  reason.value = null
  showReason.value = false
  cart.setDiscount('NONE', 0, null)
}

function apply() {
  if (hasPackagesSelected.value) {
    // Packages already applied via toggle; just close
    cart.closeDiscount()
    return
  }
  let v = numericValue.value
  if (type.value === 'PERCENT') v = Math.max(0, Math.min(100, v))
  const r = type.value === 'NONE' ? null : (reason.value || null)
  cart.setDiscount(type.value, v, r)
  cart.closeDiscount()
}
</script>
