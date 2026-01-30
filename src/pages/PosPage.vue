<template>
  <!-- IMPORTANT:
    - For admin area, keep existing top bar + 3 columns (category | products | cart)
    - For cashier area (/c/*), use touch-first, landscape 2 columns (products | cart)
      with categories inside the products column (horizontal scroll bar).
  -->
  <div class="h-full flex flex-col bg-white overflow-hidden">
    <!-- ADMIN TOP BAR (cashier layout has no topbar) -->
    <div
      v-if="!isCashier"
      class="h-14 shrink-0 flex items-center justify-between px-3 md:px-4 border-b bg-white"
    >
      <div class="flex items-center gap-3">
        <img :src="logoUrl" alt="Logo" class="h-9 w-9 rounded-xl" />
        <div class="font-extrabold tracking-tight text-lg">Toko Kopi Jaya PoS</div>

        <div class="hidden md:flex items-center gap-2 text-sm text-gray-600">
          <span class="font-semibold text-gray-800">{{ cart.outlet?.name || 'Outlet' }}</span>
          <span class="text-gray-300">•</span>
          <span>{{ cart.cashierName || 'Cashier' }}</span>
          
        </div>
      </div>

      <div class="flex items-center gap-2">

        <button
    type="button"
    class="min-h-[44px] h-10 px-3 rounded-xl border border-gray-200 bg-white
           text-sm font-extrabold text-gray-700
           hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700
           active:scale-[0.99] transition-colors inline-flex items-center gap-2"
    @click="cart.openSort()"
    title="Sort"
  >
    <span class="text-base leading-none">⇅</span>
    <span>Sort</span>
  </button>
        <button
          class="min-h-[44px] h-10 px-3 rounded-xl border text-sm font-semibold active:scale-[0.99]"
          @click="cart.openDiscount()"
        >
          Discount
        </button>
        <ChannelSelector />
      </div>
    </div>

    <!-- CASHIER INLINE HEADER (inside content, not global topbar) -->
    <div v-else class="shrink-0 border-b bg-white">
      <div class="flex items-center justify-between gap-2 px-3 py-2">
        <div class="flex items-center gap-3">
          <img :src="logoUrl" class="h-8 w-15" />
        <div class="min-w-0">
          <div class="font-extrabold tracking-tight text-base">PoS</div>
          <div class="text-xs text-gray-500 truncate">
           
            <span class="whitespace-nowrap">{{ dateTimeText }}</span> 
             • {{ cart.outlet?.name || 'Outlet' }} 
            • {{ cart.cashierName || 'Nama Kasir' }}
          </div>
        </div>
        </div>

        <div class="flex items-center gap-2">
           <button
    type="button"
    class="min-h-[44px] h-11 px-3 rounded-xl border border-gray-200 bg-white
           text-sm font-extrabold text-gray-700
           hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700
           active:scale-[0.99] transition-colors inline-flex items-center gap-2"
    @click="cart.openSort()"
    title="Sort"
  >
    <span class="text-base leading-none">⇅</span>
    <span>Sort</span>
  </button>
          <button
            class="min-h-[44px] h-11 px-3 rounded-xl border text-sm font-semibold active:scale-[0.99]"
            @click="cart.openDiscount()"
          >
            Discount
          </button>
          <ChannelSelector />
        </div>
      </div>
    </div>

    <!-- MAIN -->
    <div
      class="flex-1 min-h-0 overflow-hidden"
      :class="isCashier ? 'flex flex-col landscape:flex-row' : 'flex'"
    >
      <!-- ADMIN: show vertical categories as own scroll panel -->
      <CategorySidebar v-if="!isCashier" />

      <!-- PRODUCTS COLUMN -->
      <div class="flex-1 min-w-0 flex flex-col min-h-0 overflow-hidden">
        <!-- CASHIER: categories inside products column (scrolls horizontally) -->
        <CategoryBar v-if="isCashier" />

        <ProductGrid />
      </div>

      <!-- CART COLUMN/PANEL -->
      <CartPanel :mode="isCashier ? 'cashier' : 'admin'" />
    </div>

    <!-- MODALS -->
    <VariantModal />
    <SearchModal />
    <SortModal />
<!-- <AddonModal /> -->
<DiscountModal />
<BillNameCustomerModal />
<PaymentModal />
<ReceiptModal />
<BillsModal />
<CartItemModal />
  </div>
</template>

<script setup>
import { onMounted, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useCartStore } from '@/stores/cartStore'
import { useAuthStore } from '@/stores/auth'
import { useOutletScopeStore } from '@/stores/outletScope'
import { useLiveClock } from "../composables/useLiveClock";
import SearchModal from '@/components/pos/SearchModal.vue'
import SortModal from '@/components/pos/SortModal.vue'
const logoUrl = '/logo.png'

// PATCH-9: POS page timezone must follow POS outlet timezone (not Topbar scope timezone)
// - Locked users: outlet comes from /outlet (their outlet)
// - Admin: outlet comes from /outlet based on current outlet scope header
const posTimeZone = computed(() => cart?.outlet?.timezone || 'Asia/Jakarta')
const { timeText, dateTimeText } = useLiveClock({ timeZone: posTimeZone });


import ChannelSelector from '@/components/pos/ChannelSelector.vue'
import CategorySidebar from '@/components/pos/CategorySidebar.vue'
import CategoryBar from '@/components/pos/CategoryBar.vue'
import ProductGrid from '@/components/pos/ProductGrid.vue'
import CartPanel from '@/components/pos/CartPanel.vue'
import VariantModal from '@/components/pos/VariantModal.vue'
import DiscountModal from '@/components/pos/DiscountModal.vue'
import PaymentModal from '@/components/pos/PaymentModal.vue'
import ReceiptModal from '@/components/pos/ReceiptModal.vue'
import BillsModal from '@/components/pos/BillsModal.vue'
import CartItemModal from '@/components/pos/CartItemModal.vue'
import BillNameCustomerModal from '@/components/pos/BillNameCustomerModal.vue'

const route = useRoute()
const auth = useAuthStore()
const cart = useCartStore()
const outletScope = useOutletScopeStore()

const isCashier = computed(() => {
  // Route group cashier uses /c/* and meta.area === 'cashier'
  return route.meta?.area === 'cashier' || String(route.path || '').startsWith('/c')
})

onMounted(async () => {
  if (auth.hydrate) await auth.hydrate()
  await cart.bootstrapPOS()
const nm =
    auth?.user?.name ||
    auth?.profile?.name ||
    auth?.me?.name ||
    auth?.cashier?.name ||
    auth?.cashierName ||
    auth?.name ||
    null
 if (cart.setCashierName) cart.setCashierName(nm)
  else cart.cashierName = String(nm || '').trim() || null
})

// Admin: when switching outlet scope, refresh POS master data
watch(
  () => outletScope.headerValue,
  async (v, prev) => {
    if (!auth?.user || auth.user?.outlet_id) return // locked users
    if (v === prev) return
    // Prevent cross-outlet cart items causing checkout validation failures
    if (cart.resetForNewSale) cart.resetForNewSale()
    await cart.bootstrapPOS()
  }
)
</script>
