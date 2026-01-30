<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
      <div>
        <div class="text-xs text-gray-500">
          <RouterLink to="/payment-methods" class="hover:underline">Payment Methods</RouterLink>
          <span class="mx-1">/</span>
          <span class="font-mono">{{ id }}</span>
        </div>
        <h1 class="mt-1 text-xl font-semibold text-gray-900">{{ form.name || "Payment Method" }}</h1>
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          class="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
          @click="load"
          :disabled="loading"
        >
          Reload
        </button>

        <button
          v-if="canUpdate"
          type="button"
          class="rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-60"
          @click="save"
          :disabled="loading || saving"
        >
          {{ saving ? "Saving..." : "Save" }}
        </button>
      </div>
    </div>

    <div v-if="banner" class="rounded-lg border p-3 text-sm"
         :class="banner.type === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-green-200 bg-green-50 text-green-700'">
      {{ banner.message }}
    </div>

    <div class="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm md:p-6">
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Name</label>
          <input
            v-model.trim="form.name"
            type="text"
            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 disabled:opacity-70"
            :disabled="!canUpdate || loading"
          />
          <p v-if="fieldError('name')" class="mt-1 text-sm text-red-600">{{ fieldError("name") }}</p>
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Type</label>
          <select
            v-model="form.type"
            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 disabled:opacity-70"
            :disabled="!canUpdate || loading"
          >
            <option v-for="t in PAYMENT_METHOD_TYPES" :key="t.key" :value="t.key">{{ t.label }}</option>
          </select>
          <p v-if="fieldError('type')" class="mt-1 text-sm text-red-600">{{ fieldError("type") }}</p>
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Sort order</label>
          <input
            v-model.number="form.sort_order"
            type="number"
            min="0"
            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 disabled:opacity-70"
            :disabled="!canUpdate || loading"
          />
          <p v-if="fieldError('sort_order')" class="mt-1 text-sm text-red-600">{{ fieldError("sort_order") }}</p>
        </div>

        <div class="flex items-center gap-2 md:pt-7">
          <input
            id="active"
            v-model="form.is_active"
            type="checkbox"
            class="h-4 w-4 rounded border-gray-300"
            :disabled="!canUpdate || loading"
          />
          <label for="active" class="text-sm text-gray-700">Active</label>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { useRoute } from "vue-router";
import { api, extractApiError } from "../lib/api";
import { useAuthStore } from "../stores/auth";
import { can } from "../lib/ability";
import { PAYMENT_METHOD_TYPES } from "../lib/constants";

const route = useRoute();
const auth = useAuthStore();

const id = computed(() => String(route.params.id || ""));
const canUpdate = computed(() => can(auth.permissions, "payment_method.update"));

const loading = ref(false);
const saving = ref(false);
const banner = ref(null);
const errors = ref({});

const form = reactive({
  id: "",
  name: "",
  type: "CASH",
  sort_order: 0,
  is_active: true
});

function setBanner(type, message) {
  banner.value = { type, message };
  window.clearTimeout(setBanner._t);
  setBanner._t = window.setTimeout(() => (banner.value = null), 2500);
}

function fieldError(field) {
  const e = errors.value?.[field];
  return Array.isArray(e) ? e[0] : "";
}

async function load() {
  loading.value = true;
  errors.value = {};
  banner.value = null;

  try {
    const res = await api.get(`/payment-methods/${id.value}`);
    const data = res?.data?.data;
    form.id = data.id;
    form.name = data.name || "";
    form.type = data.type || "CASH";
    form.sort_order = Number.isFinite(data.sort_order) ? data.sort_order : 0;
    form.is_active = !!data.is_active;
  } catch (err) {
    const e = extractApiError(err);
    setBanner("error", e.message);
  } finally {
    loading.value = false;
  }
}

async function save() {
  if (!canUpdate.value) return;

  saving.value = true;
  errors.value = {};
  banner.value = null;

  try {
    await api.put(`/payment-methods/${id.value}`, {
      name: form.name,
      type: form.type,
      sort_order: form.sort_order ?? 0,
      is_active: !!form.is_active
    });

    setBanner("success", "Payment method updated");
    await load();
  } catch (err) {
    const e = extractApiError(err);
    if (e.code === "VALIDATION_ERROR" && e.errors) {
      errors.value = e.errors;
      setBanner("error", "Validation error");
    } else {
      setBanner("error", e.message);
    }
  } finally {
    saving.value = false;
  }
}

onMounted(load);
</script>
