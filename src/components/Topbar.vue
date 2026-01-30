<template>
  <nav class="sticky top-0 z-30 w-full border-b border-gray-200 bg-white">
    <div class="mx-auto flex max-w-screen-2xl items-center justify-between px-4 py-3">
      <div class="flex items-center gap-3">
        <button
          type="button"
          class="inline-flex items-center rounded-lg p-2 text-gray-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-200 md:hidden"
          @click="$emit('toggleSidebar')"
          aria-label="Toggle sidebar"
        >
          <svg class="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
            <path
              fill-rule="evenodd"
              d="M2 4.75A.75.75 0 0 1 2.75 4h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 4.75ZM2 10a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 10Zm0 5.25A.75.75 0 0 1 2.75 14.5h14.5a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1-.75-.75Z"
              clip-rule="evenodd"
            />
          </svg>
        </button>

        <div class="flex items-center gap-2">
          <img src="/logo.png" alt="Logo" class="h-8 w-8 rounded-lg" />
          <span class="text-lg font-semibold text-gray-900">{{ appName }}</span>
          <span class="hidden text-sm text-gray-500 md:inline">Web POS</span>
        </div>
      </div>

      <div class="flex items-center gap-3">
        <!-- Outlet selector (Admin only) -->
        <div v-if="showOutletSelector" class="flex items-center gap-2">
          <label class="hidden text-xs font-semibold text-gray-600 md:inline">Outlet</label>
          <select
            class="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-200"
            :value="outletScopeValue"
            @change="onChangeOutlet"
          >
            <option value="ALL">All</option>
            <option v-for="o in outletScope.outlets" :key="o.id" :value="o.id">
              {{ o.name }}
            </option>
          </select>
        </div>

        <!-- Info block: User • Outlet • Live clock -->
        <div class="hidden max-w-[52vw] flex-col items-end leading-tight md:flex">
          <div class="truncate text-sm font-semibold text-gray-900">
            {{ userName }}
          </div>
          <div class="flex items-center gap-2 text-xs text-gray-500">
            <span class="max-w-[22rem] truncate">{{ outletName }}</span>
            <span class="text-gray-300">|</span>
            <span class="whitespace-nowrap">{{ dateTimeText }}</span>
          </div>
        </div>

        <!-- Mobile compact: only time -->
        <div class="flex items-center gap-2 text-xs text-gray-600 md:hidden">
          <span class="whitespace-nowrap">{{ timeText }}</span>
        </div>

        <button
          type="button"
          class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-200"
          @click="onLogout"
        >
          Logout
        </button>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";
import { useOutletScopeStore } from "../stores/outletScope";
import { useLiveClock } from "../composables/useLiveClock";
import { useActiveTimezone } from "../composables/useActiveTimezone";

const router = useRouter();
const auth = useAuthStore();
const outletScope = useOutletScopeStore();

const appName = computed(() => import.meta.env.VITE_APP_NAME || "Toko Kopi Jaya PoS");

const { activeTimeZone } = useActiveTimezone();
const { timeText, dateTimeText } = useLiveClock({ timeZone: activeTimeZone });

const userName = computed(() => {
  const n = auth.user?.name;
  return n && String(n).trim() ? String(n) : "User";
});

const showOutletSelector = computed(() => {
  // Admin users have outlet_id = null (per spec)
  return auth.isAuthed && auth.user && !auth.user.outlet_id;
});

const outletScopeValue = computed(() => {
  return outletScope.mode === 'ONE' && outletScope.outletId ? outletScope.outletId : 'ALL'
})

const outletName = computed(() => {
  // Cashier/manager: show locked outlet name from user profile if available
  if (auth.user?.outlet_id) {
    const outlet = auth.user?.outlet;
    const name = outlet?.name;
    if (name && String(name).trim()) return String(name);
    return 'Outlet'
  }

  // Admin: reflect scope selection
  if (outletScope.mode === 'ALL') return 'All Outlets'
  const found = (outletScope.outlets || []).find((o) => String(o.id) === String(outletScope.outletId))
  return found?.name || 'Selected Outlet'
});

onMounted(async () => {
  if (!showOutletSelector.value) return
  if (!Array.isArray(outletScope.outlets) || outletScope.outlets.length === 0) {
    await outletScope.loadOutlets()
  }
})

function onChangeOutlet(e) {
  const val = String(e?.target?.value || 'ALL')
  if (val === 'ALL') outletScope.setAll()
  else outletScope.setOutlet(val)

  // Auto reload current view so outlet-scoped pages refresh immediately.
  // This keeps behavior simple and consistent across all admin pages.
  try {
    router.go(0)
  } catch {
    window.location.reload()
  }
}

async function onLogout() {
  await auth.logout();
  router.replace({ name: "login" });
}
</script>
