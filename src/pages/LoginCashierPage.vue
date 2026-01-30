<template>
  <div class="min-h-screen bg-gray-50">
    <div class="mx-auto flex min-h-screen max-w-screen-sm items-center px-4">
      <div class="w-full rounded-2xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
        <div class="mb-6">
          <img src="/logo.png" alt="Logo" class="mx-auto mb-3 h-12 w-12 rounded-2xl object-contain" />
          <h1 class="text-xl font-semibold text-gray-900">{{ appName }}</h1>
          <p class="mt-1 text-sm text-gray-600">Login sebagai <span class="font-semibold">POS</span>.</p>
        </div>

        <form class="space-y-4" @submit.prevent="submit">
          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Code Outlet</label>
            <input
              v-model.trim="outletCode"
              class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
              placeholder="OJAYA-MALANG"
              autocomplete="organization"
              required
            />
            <p v-if="fieldError('outlet_code')" class="mt-1 text-sm text-red-600">
              {{ fieldError("outlet_code") }}
            </p>
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">NISJ</label>
            <input
              v-model.trim="nisj"
              inputmode="numeric"
              class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
              placeholder="10012501001"
              autocomplete="username"
              required
            />
            <p v-if="fieldError('nisj')" class="mt-1 text-sm text-red-600">
              {{ fieldError("nisj") }}
            </p>
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Password</label>
            <input
              v-model="password"
              type="password"
              class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
              placeholder="password"
              autocomplete="current-password"
              required
            />
            <p v-if="fieldError('password')" class="mt-1 text-sm text-red-600">
              {{ fieldError("password") }}
            </p>
          </div>

          <div v-if="generalError" class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {{ generalError }}
          </div>

          <button
            type="submit"
            class="w-full rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white hover:bg-gray-800 focus:outline-none focus:ring-4 focus:ring-gray-200 disabled:opacity-60"
            :disabled="loading"
          >
            {{ loading ? "Signing in..." : "Login POS" }}
          </button>

          <div class="flex items-center justify-between">
            <button type="button" class="text-xs font-semibold text-gray-700 hover:underline" @click="goBack()">
              ← Pilih mode
            </button>
            <div class="text-xs text-gray-500">
              Demo: <span class="font-mono">10012501001 / password123</span>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";

const router = useRouter();
const route = useRoute();
const auth = useAuthStore();

const appName = computed(() => import.meta.env.VITE_APP_NAME || "Toko Kopi Jaya PoS");

const outletCode = ref("");
const nisj = ref("10012501001");
const password = ref("password123");

const loading = ref(false);
const generalError = ref("");
const errors = ref({});

function fieldError(field) {
  const e = errors.value?.[field];
  return Array.isArray(e) ? e[0] : "";
}

function safeNextPath(next) {
  if (!next) return "";
  if (next.startsWith("http://") || next.startsWith("https://")) return "";
  if (!next.startsWith("/")) return "";
  return next;
}

function isCashierAllowedNext(path) {
  // Kasir tidak boleh diarahkan ke halaman admin (master/settings) atau area admin default.
  const blockedPrefixes = [
    "/products",
    "/categories",
    "/payment-methods",
    "/settings",
    "/dashboard",
  ];
  if (blockedPrefixes.some((p) => path === p || path.startsWith(p + "/"))) return false;

  // Only allow cashier area navigation
  if (path.startsWith("/c")) return true;
  return false;
}

async function submit() {
  loading.value = true;
  generalError.value = "";
  errors.value = {};

  try {
    await auth.login({ nisj: nisj.value, password: password.value, login_as: 'POS', outlet_code: outletCode.value });

    const roles = auth.user?.roles || [];
    const isPosOnly = (roles.includes("cashier") || roles.includes('squad')) && !roles.includes("admin") && !roles.includes("manager") && !roles.includes('manajer');

    // If user is actually admin/manager, redirect to admin dashboard.
    if (!isPosOnly) {
      router.replace({ name: "dashboard" });
      return;
    }

    const rawNext = safeNextPath(route.query.next ? String(route.query.next) : "");
    const next = rawNext && isCashierAllowedNext(rawNext) ? rawNext : "";
    router.replace(next || { name: "cashier-pos" });
  } catch (err) {
    const res = err?.response?.data;
    const code = res?.error_code || res?.error?.code;
    const vErrors = res?.errors || res?.error?.details?.errors;

    if (code === "VALIDATION_ERROR" || vErrors) {
      errors.value = vErrors || {};
      if (!Object.keys(errors.value).length) generalError.value = res?.message || "Login gagal";
    } else {
      generalError.value = res?.message || "Login gagal";
    }
  } finally {
    loading.value = false;
  }
}

function goBack() {
  const next = route.query.next ? String(route.query.next) : "";
  router.replace(next ? { name: "login", query: { next } } : { name: "login" });
}
</script>
