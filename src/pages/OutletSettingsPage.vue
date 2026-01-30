<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 class="text-xl font-semibold text-gray-900">Outlet Settings</h1>
        <p class="mt-1 text-sm text-gray-600">
          Kelola informasi outlet untuk struk dan konfigurasi operasional.
        </p>
      </div>

      <div class="flex items-center gap-2">
        <span
          class="inline-flex items-center rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-medium text-gray-700"
        >
          Permission: {{ canUpdate ? "outlet.update" : "view-only" }}
        </span>
      </div>
    </div>

    <div class="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm md:p-6">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-sm font-semibold text-gray-900">Informasi Outlet</h2>
        <button
          type="button"
          class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-200 disabled:opacity-60"
          @click="reload"
          :disabled="loading || !scopeOk"
        >
          Reload
        </button>
      </div>

      <div v-if="!scopeOk" class="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
        Mode <span class="font-semibold">All Outlets</span> tidak bisa digunakan di halaman Outlet Settings. Pilih salah satu outlet di selector topbar.
      </div>

      <div v-if="banner" class="mb-4 rounded-lg border p-3 text-sm"
           :class="banner.type === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-green-200 bg-green-50 text-green-700'">
        {{ banner.message }}
      </div>

      <div
        v-if="!scopeOk"
        class="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700"
      >
        Admin mode is currently set to <span class="font-semibold">All Outlets</span>.
        Please choose a specific outlet from the topbar selector to view/edit Outlet Settings.
      </div>

      <form class="space-y-4" @submit.prevent="save">
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Nama Outlet</label>
            <input
              v-model.trim="form.name"
              type="text"
              class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900 disabled:opacity-70"
              :disabled="!canUpdate || loading || !scopeOk"
              placeholder="Outlet Utama"
              required
            />
            <p v-if="fieldError('name')" class="mt-1 text-sm text-red-600">{{ fieldError("name") }}</p>
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">No. Telepon</label>
            <input
              v-model.trim="form.phone"
              type="text"
              class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900 disabled:opacity-70"
              :disabled="!canUpdate || loading || !scopeOk"
              placeholder="08123456789"
            />
            <p v-if="fieldError('phone')" class="mt-1 text-sm text-red-600">{{ fieldError("phone") }}</p>
          </div>
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Alamat</label>
          <textarea
            v-model.trim="form.address"
            rows="4"
            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900 disabled:opacity-70"
            :disabled="!canUpdate || loading || !scopeOk"
            placeholder="Jl. Contoh No. 1"
          ></textarea>
          <p v-if="fieldError('address')" class="mt-1 text-sm text-red-600">{{ fieldError("address") }}</p>
        </div>

        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Timezone</label>
            <select
              v-model="form.timezone"
              class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900 disabled:opacity-70"
              :disabled="!canUpdate || loading || !scopeOk"
            >
              <option value="Asia/Jakarta">Asia/Jakarta (WIB)</option>
              <option value="Asia/Makassar">Asia/Makassar (WITA)</option>
              <option value="Asia/Jayapura">Asia/Jayapura (WIT)</option>
              <option value="UTC">UTC</option>
            </select>
            <p v-if="fieldError('timezone')" class="mt-1 text-sm text-red-600">{{ fieldError("timezone") }}</p>
            <p class="mt-1 text-xs text-gray-500">
              Opsi timezone.
            </p>
          </div>

          <div class="flex items-end">
            <button
              type="submit"
              class="w-full rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white hover:bg-gray-800 focus:outline-none focus:ring-4 focus:ring-gray-200 disabled:opacity-60"
              :disabled="!canUpdate || loading || !scopeOk"
            >
              {{ loading ? "Saving..." : "Save" }}
            </button>
          </div>
        </div>

        <div v-if="!canUpdate" class="rounded-lg border border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-800">
          Kamu hanya punya akses melihat. Untuk mengubah, butuh permission <span class="font-mono">outlet.update</span>.
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { api, extractApiError } from "../lib/api";
import { useAuthStore } from "../stores/auth";
import { useOutletScopeStore } from "../stores/outletScope";
import { can } from "../lib/ability";

const auth = useAuthStore();
const outletScope = useOutletScopeStore();

const loading = ref(false);
const errors = ref({});
const banner = ref(null);

const form = reactive({
  id: "",
  name: "",
  address: "",
  phone: "",
  timezone: "Asia/Jakarta"
});

const canUpdate = computed(() => can(auth.permissions, "outlet.update"));

const scopeOk = computed(() => {
  // Cashier/manager: locked to outlet
  if (auth.user?.outlet_id) return true
  // Admin must choose a specific outlet (backend rejects /outlet in ALL mode)
  return outletScope.mode === 'ONE' && !!outletScope.outletId
})

function fieldError(field) {
  const e = errors.value?.[field];
  return Array.isArray(e) ? e[0] : "";
}

function setBanner(type, message) {
  banner.value = { type, message };
  // auto-hide (simple)
  window.clearTimeout(setBanner._t);
  setBanner._t = window.setTimeout(() => {
    banner.value = null;
  }, 3000);
}

async function load() {
  if (!scopeOk.value) {
    setBanner('error', 'Pilih outlet terlebih dahulu (Topbar selector) untuk mengubah Outlet Settings.')
    return
  }
  loading.value = true;
  errors.value = {};
  banner.value = null;

  try {
    const res = await api.get("/outlet");
    const payload = res?.data?.data;
    const outlet = payload?.data ? payload.data : payload;

    form.id = outlet?.id || "";
    form.name = outlet?.name || "";
    form.address = outlet?.address || "";
    form.phone = outlet?.phone || "";
    form.timezone = outlet?.timezone || "Asia/Jakarta";
  } catch (err) {
    const e = extractApiError(err);
    setBanner("error", e.message);
  } finally {
    loading.value = false;
  }
}

async function save() {
  if (!canUpdate.value) return;

  loading.value = true;
  errors.value = {};
  banner.value = null;

  try {
    const res = await api.put("/outlet", {
      name: form.name,
      address: form.address || null,
      phone: form.phone || null,
      timezone: form.timezone || "Asia/Jakarta"
    });

    const payload = res?.data?.data;
    const outlet = payload?.data ? payload.data : payload;

    form.id = outlet?.id || form.id;
    setBanner("success", "Outlet updated");
  } catch (err) {
    const e = extractApiError(err);
    if (e.code === "VALIDATION_ERROR" && e.errors) {
      errors.value = e.errors;
      setBanner("error", "Validation error");
    } else {
      setBanner("error", e.message);
    }
  } finally {
    loading.value = false;
  }
}

async function reload() {
  await load();
}

onMounted(load);
</script>
