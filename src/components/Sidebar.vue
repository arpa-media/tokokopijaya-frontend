<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { can } from '../lib/ability'

defineProps({ open: { type: Boolean, default: false } })

const route = useRoute()
const auth = useAuthStore()

const canDashboard = computed(() => can(auth.permissions, 'dashboard.view'))
const canViewReport = computed(() => can(auth.permissions, 'report.view'))
const canSaleView = computed(() => can(auth.permissions, 'sale.view'))
const canCancelApprove = computed(() => can(auth.permissions, 'sale.cancel.approve'))

const canViewCategory = computed(() => can(auth.permissions, 'category.view'))
const canViewCustomer = computed(() => can(auth.permissions, 'customer.view'))
const canViewProduct = computed(() => can(auth.permissions, 'product.view'))
const canViewPaymentMethod = computed(() => can(auth.permissions, 'payment_method.view'))
const canViewDiscount = computed(() => can(auth.permissions, 'discount.view'))
const canViewTax = computed(() => can(auth.permissions, 'taxes.view'))
const canViewOutlet = computed(() => can(auth.permissions, 'outlet.view'))

function isActivePath(path) {
  return route.path === path || route.path.startsWith(path + '/')
}
</script>

<template>
  <div v-if="open" class="fixed inset-0 z-40 bg-gray-900/50 md:hidden" @click="$emit('close')"></div>

  <aside
    class="fixed left-0 top-[57px] z-50 h-[calc(100vh-57px)] w-72 border-r border-gray-200 bg-white md:static md:z-auto md:top-0 md:h-auto md:w-64"
    :class="open ? 'translate-x-0' : '-translate-x-full md:translate-x-0'"
  >
    <div class="h-full overflow-y-auto p-4">
      <ul class="space-y-2 text-sm font-medium">
        <li v-if="canDashboard">
          <RouterLink
            to="/dashboard"
            class="flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-gray-100"
            :class="isActivePath('/dashboard') ? 'bg-gray-100 text-gray-900' : 'text-gray-700'"
          >
            <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100">
              <span class="text-xs font-semibold">D</span>
            </span>
            <span>Dashboard</span>
          </RouterLink>
        </li>

        <!-- Finance -->
        <li class="pt-4" v-if="canSaleView || canViewReport || canCancelApprove">
          <div class="px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">Finance</div>
        </li>

        <li v-if="canSaleView">
          <RouterLink
            to="/sales"
            class="flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-gray-100"
            :class="isActivePath('/sales') ? 'bg-gray-100 text-gray-900' : 'text-gray-700'"
          >
            <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100">
              <span class="text-xs font-semibold">S</span>
            </span>
            <span>Sales</span>
          </RouterLink>
        </li>

        <li v-if="canViewReport">
          <RouterLink
            to="/reports"
            class="flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-gray-100"
            :class="isActivePath('/reports') ? 'bg-gray-100 text-gray-900' : 'text-gray-700'"
          >
            <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100">
              <span class="text-xs font-semibold">R</span>
            </span>
            <span>Report</span>
          </RouterLink>
        </li>

        <li v-if="canCancelApprove">
          <RouterLink
            to="/cancel-requests"
            class="flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-gray-100"
            :class="isActivePath('/cancel-requests') ? 'bg-gray-100 text-gray-900' : 'text-gray-700'"
          >
            <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100">
              <span class="text-xs font-semibold">X</span>
            </span>
            <span>Cancel Bill</span>
          </RouterLink>
        </li>

        <!-- Master Data -->
        <li class="pt-4" v-if="canViewCategory">
          <div class="px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">Master Data</div>
        </li>

        <li v-if="canViewCategory">
          <RouterLink
            to="/categories"
            class="flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-gray-100"
            :class="isActivePath('/categories') ? 'bg-gray-100 text-gray-900' : 'text-gray-700'"
          >
            <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100">
              <span class="text-xs font-semibold">C</span>
            </span>
            <span>Categories</span>
          </RouterLink>
        </li>

        <li v-if="canViewCustomer">
          <RouterLink
            to="/customers"
            class="flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-gray-100"
            :class="isActivePath('/customers') ? 'bg-gray-100 text-gray-900' : 'text-gray-700'"
          >
            <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100">
              <span class="text-xs font-semibold">CU</span>
            </span>
            <span>Customer</span>
          </RouterLink>
        </li>

        <!-- Sales Outlet -->
        <li class="pt-4" v-if="canViewProduct || canViewPaymentMethod || canViewDiscount || canViewTax">
          <div class="px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">Sales Outlet</div>
        </li>

        <li v-if="canViewProduct">
          <RouterLink
            to="/products"
            class="flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-gray-100"
            :class="isActivePath('/products') ? 'bg-gray-100 text-gray-900' : 'text-gray-700'"
          >
            <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100">
              <span class="text-xs font-semibold">P</span>
            </span>
            <span>Product</span>
          </RouterLink>
        </li>

        <li v-if="canViewPaymentMethod">
          <RouterLink
            to="/payment-methods"
            class="flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-gray-100"
            :class="isActivePath('/payment-methods') ? 'bg-gray-100 text-gray-900' : 'text-gray-700'"
          >
            <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100">
              <span class="text-xs font-semibold">PM</span>
            </span>
            <span>Payment Method</span>
          </RouterLink>
        </li>

        <li v-if="canViewDiscount">
          <RouterLink
            to="/discounts"
            class="flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-gray-100"
            :class="isActivePath('/discounts') ? 'bg-gray-100 text-gray-900' : 'text-gray-700'"
          >
            <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100">
              <span class="text-xs font-semibold">D</span>
            </span>
            <span>Discount</span>
          </RouterLink>
        </li>

        <li v-if="canViewTax">
          <RouterLink
            to="/taxes"
            class="flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-gray-100"
            :class="isActivePath('/taxes') ? 'bg-gray-100 text-gray-900' : 'text-gray-700'"
          >
            <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100">
              <span class="text-xs font-semibold">T</span>
            </span>
            <span>Taxes</span>
          </RouterLink>
        </li>

        <!-- Stock Management (Dummy) -->
        <li class="pt-4">
          <div class="px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">Stock Manajemen</div>
        </li>

        <li>
          <RouterLink to="/bill-of-material" class="flex items-center gap-3 rounded-lg px-3 py-3 text-gray-400 hover:bg-gray-50" :class="isActivePath('/bill-of-material') ? 'bg-gray-50' : ''">
            <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100"><span class="text-xs font-semibold">BOM</span></span>
            <span>Bill of Material (Dummy)</span>
          </RouterLink>
        </li>
        <li>
          <RouterLink to="/check-stock" class="flex items-center gap-3 rounded-lg px-3 py-3 text-gray-400 hover:bg-gray-50" :class="isActivePath('/check-stock') ? 'bg-gray-50' : ''">
            <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100"><span class="text-xs font-semibold">CS</span></span>
            <span>Cek Stock (Dummy)</span>
          </RouterLink>
        </li>
        <li>
          <RouterLink to="/request-stock" class="flex items-center gap-3 rounded-lg px-3 py-3 text-gray-400 hover:bg-gray-50" :class="isActivePath('/request-stock') ? 'bg-gray-50' : ''">
            <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100"><span class="text-xs font-semibold">RS</span></span>
            <span>Request Stock (Dummy)</span>
          </RouterLink>
        </li>

        <!-- Setting -->
        <li class="pt-4">
          <div class="px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">Setting</div>
        </li>

        <li v-if="canViewOutlet">
          <RouterLink
            to="/settings/outlet"
            class="flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-gray-100"
            :class="isActivePath('/settings/outlet') ? 'bg-gray-100 text-gray-900' : 'text-gray-700'"
          >
            <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100">
              <span class="text-xs font-semibold">O</span>
            </span>
            <span>Outlet</span>
          </RouterLink>
        </li>

        <li>
          <RouterLink to="/users" class="flex items-center gap-3 rounded-lg px-3 py-3 text-gray-400 hover:bg-gray-50" :class="isActivePath('/users') ? 'bg-gray-50' : ''">
            <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100"><span class="text-xs font-semibold">U</span></span>
            <span>User Manajemen (Dummy)</span>
          </RouterLink>
        </li>
      </ul>
    </div>
  </aside>
</template>
