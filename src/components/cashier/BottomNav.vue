<template>
  <!-- Fixed bottom like mokaPOS -->
  <nav
    class="fixed bottom-0 left-0 right-0 z-40 bg-[#1f3b8a] text-white shadow-[0_-2px_10px_rgba(0,0,0,0.18)]"
  >
    <!-- height + safe area -->
    <div class="mx-auto flex h-16 max-w-screen-sm px-1 pb-[env(safe-area-inset-bottom)]">
      <!-- Item -->
      <RouterLink
        :to="{ name: 'cashier-dashboard' }"
        class="moka-item"
        :class="isActive('cashier-dashboard') ? 'moka-active' : 'moka-inactive'"
      >
        <span class="moka-icon">☰</span>
        <span class="moka-label">Dashboard</span>
        <span class="moka-indicator" />
      </RouterLink>

      <RouterLink
        :to="{ name: 'cashier-sales' }"
        class="moka-item"
        :class="isActive('cashier-sales') ? 'moka-active' : 'moka-inactive'"
      >
        <span class="moka-icon">★</span>
        <span class="moka-label">Sales</span>
        <span class="moka-indicator" />
      </RouterLink>

      

      <RouterLink
        :to="{ name: 'cashier-pos' }"
        class="moka-item"
        :class="isActive('cashier-pos') ? 'moka-active' : 'moka-inactive'"
      >
        <span class="moka-icon">▦</span>
        <span class="moka-label">POS</span>
        <span class="moka-indicator" />
      </RouterLink>

      <RouterLink
        :to="{ name: 'cashier-printer' }"
        class="moka-item"
        :class="isActive('cashier-printer') ? 'moka-active' : 'moka-inactive'"
      >
        <span class="moka-icon">🖨</span>
        <span class="moka-label">Printer</span>
        <span class="moka-indicator" />
      </RouterLink>

      <button
        type="button"
        class="moka-item moka-inactive"
        @click="doLogout"
      >
        <span class="moka-icon">⚙︎</span>
        <span class="moka-label">Logout</span>
        <span class="moka-indicator" />
      </button>
    </div>
  </nav>
</template>

<script setup>
import { computed } from "vue";
import { RouterLink, useRoute, useRouter } from "vue-router";
import { useAuthStore } from "../../stores/auth";
import { useCartStore } from "../../stores/cartStore";
const cart = useCartStore();

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const currentName = computed(() => String(route.name || ""));

function isActive(name) {
  return currentName.value === name;
}

async function doLogout() {
  await auth.logout();
  router.replace({ name: "login" });
}
</script>

<style scoped>
/* “mokaPOS-ish” bottom item */
.moka-item {
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  border-radius: 10px;
  margin: 6px 4px; /* creates the pill spacing like screenshot */
  text-decoration: none;
  user-select: none;
}

/* Icon & label sizing close to screenshot */
.moka-icon {
  font-size: 20px;
  line-height: 1;
  transform: translateY(-1px);
}

.moka-label {
  font-size: 11px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: 0.2px;
}

/* inactive: slightly dim */
.moka-inactive {
  opacity: 0.9;
}

/* active: subtle highlight panel */
.moka-active {
  background: rgba(255, 255, 255, 0.10);
  opacity: 1;
}

/* small “active dot/line” indicator */
.moka-indicator {
  position: absolute;
  bottom: 6px;
  width: 18px;
  height: 3px;
  border-radius: 999px;
  background: transparent;
}

.moka-active .moka-indicator {
  background: rgba(255, 255, 255, 0.95);
}
</style>
