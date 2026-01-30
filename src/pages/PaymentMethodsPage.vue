<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 class="text-xl font-semibold text-gray-900">Payment Methods</h1>
        <p class="mt-1 text-sm text-gray-600">
          Kelola metode pembayaran untuk outlet aktif.
        </p>
      </div>

      <div class="flex items-center gap-2">
        <button
          v-if="canCreate"
          type="button"
          class="rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white hover:bg-gray-800 focus:outline-none focus:ring-4 focus:ring-gray-200 disabled:opacity-60"
          @click="openCreate"
          :disabled="!scopeOkForOutletOps"
        >
          + New Payment Method
        </button>
      </div>
    </div>

    <div
      v-if="!scopeOkForOutletOps"
      class="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"
    >
      Mode <span class="font-semibold">All Outlets</span> tidak bisa dipakai untuk kelola Payment Methods (aktif/nonaktif per outlet).
      Pilih salah satu outlet di selector topbar.
    </div>

    <div v-else class="rounded-lg border border-gray-200 bg-white p-3 text-sm text-gray-700">
      Outlet aktif sekarang: <span class="font-semibold">{{ activeOutletName }}</span>
    </div>

    <!-- Filters -->
    <div class="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm md:p-6">
      <div class="grid grid-cols-1 gap-3 md:grid-cols-6">
        <div class="md:col-span-2">
          <label class="mb-1 block text-sm font-medium text-gray-700">Search</label>
          <input
            v-model.trim="filters.q"
            type="text"
            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
            placeholder="Search name..."
            @keyup.enter="applyFilters"
          />
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Type</label>
          <select
            v-model="filters.type"
            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
          >
            <option value="">All</option>
            <option v-for="t in PAYMENT_METHOD_TYPES" :key="t.key" :value="t.key">
              {{ t.label }}
            </option>
          </select>
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Status</label>
          <select
            v-model="filters.is_active"
            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
          >
            <option value="">All</option>
            <option value="1">Active</option>
            <option value="0">Inactive</option>
          </select>
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Sort</label>
          <select
            v-model="filters.sort"
            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
          >
            <option value="sort_order">Sort order</option>
            <option value="name">Name</option>
            <option value="type">Type</option>
            <option value="is_active">Active</option>
            <option value="updated_at">Updated</option>
          </select>
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Dir</label>
          <select
            v-model="filters.dir"
            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
          >
            <option value="asc">ASC</option>
            <option value="desc">DESC</option>
          </select>
        </div>
      </div>

      <div class="mt-4 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-200"
            @click="applyFilters"
            :disabled="loading"
          >
            Apply
          </button>
          <button
            type="button"
            class="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-200"
            @click="resetFilters"
            :disabled="loading"
          >
            Reset
          </button>
        </div>

        <div class="flex items-center gap-2">
          <label class="text-sm text-gray-700">Per page</label>
          <select
            v-model.number="filters.per_page"
            class="rounded-lg border border-gray-300 bg-gray-50 p-2 text-sm text-gray-900"
            @change="applyFilters"
          >
            <option :value="10">10</option>
            <option :value="15">15</option>
            <option :value="25">25</option>
            <option :value="50">50</option>
          </select>
        </div>
      </div>

      <div v-if="banner" class="mt-4 rounded-lg border p-3 text-sm"
           :class="banner.type === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-green-200 bg-green-50 text-green-700'">
        {{ banner.message }}
      </div>
    </div>

    <!-- Table (Tabs) -->
    <div class="flex items-center gap-2">
      <button
        type="button"
        class="rounded-lg border px-4 py-2 text-sm font-semibold"
        :class="tab === 'global' ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'"
        @click="tab = 'global'"
      >
        Global Payment Methods
      </button>
      <button
        type="button"
        class="rounded-lg border px-4 py-2 text-sm font-semibold"
        :class="tab === 'active' ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'"
        @click="tab = 'active'"
      >
        Active Payment Methods (Outlet)
      </button>
    </div>

    <div v-if="tab === 'global'" class="rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm text-gray-700">
          <thead class="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th class="px-6 py-4">Name</th>
              <th class="px-6 py-4">Type</th>
              <th class="px-6 py-4">Sort</th>
              <th class="px-6 py-4">Active (Outlet)</th>
              <th class="px-6 py-4">Updated</th>
              <th class="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td class="px-6 py-5" colspan="6">Loading...</td>
            </tr>

            <tr v-else-if="items.length === 0">
              <td class="px-6 py-5 text-gray-500" colspan="6">No payment methods found.</td>
            </tr>

            <tr v-else v-for="m in items" :key="m.id" class="border-t">
              <td class="px-6 py-4 font-medium text-gray-900">
                <button class="text-left hover:underline" @click="goDetail(m)">
                  {{ m.name }}
                </button>
              </td>
              <td class="px-6 py-4">
                <span class="rounded-full border border-gray-200 bg-gray-50 px-2 py-1 text-xs font-medium text-gray-700">
                  {{ labelType(m.type) }}
                </span>
              </td>
              <td class="px-6 py-4">{{ m.sort_order }}</td>
              <td class="px-6 py-4">
                <span
                  class="inline-flex rounded-full px-2 py-1 text-xs font-medium"
                  :class="isActiveInOutlet(m) ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-gray-100 text-gray-600 border border-gray-200'">
                  {{ isActiveInOutlet(m) ? "Active" : "Inactive" }}
                </span>
              </td>
              <td class="px-6 py-4 text-xs text-gray-500">{{ fmtDate(m.updated_at) }}</td>
              <td class="px-6 py-4">
                <div class="flex justify-end gap-2">
                  <button
                    class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    @click="toggleOutletActive(m, false)"
                    v-if="isActiveInOutlet(m)"
                  >
                    Deactivate
                  </button>
                  <button
                    class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    @click="toggleOutletActive(m, true)"
                    v-else
                  >
                    Activate
                  </button>
                  <button
                    class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    @click="openEdit(m)"
                    v-if="canUpdate"
                  >
                    Edit
                  </button>
                  <button
                    class="rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
                    @click="askDelete(m)"
                    v-if="canDelete"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="flex flex-col gap-2 border-t border-gray-200 px-4 py-4 md:flex-row md:items-center md:justify-between">
        <div class="text-sm text-gray-600">
          Page {{ pagination.current_page }} of {{ pagination.last_page }} — Total {{ pagination.total }}
        </div>

        <div class="flex items-center gap-2">
          <button
            class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
            :disabled="loading || pagination.current_page <= 1"
            @click="goPage(pagination.current_page - 1)"
          >
            Prev
          </button>
          <button
            class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
            :disabled="loading || pagination.current_page >= pagination.last_page"
            @click="goPage(pagination.current_page + 1)"
          >
            Next
          </button>
        </div>
      </div>
    </div>

    <div v-else class="rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm text-gray-700">
          <thead class="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th class="px-6 py-4">Name</th>
              <th class="px-6 py-4">Type</th>
              <th class="px-6 py-4">Sort</th>
              <th class="px-6 py-4">Active (Outlet)</th>
              <th class="px-6 py-4">Updated</th>
              <th class="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td class="px-6 py-5" colspan="6">Loading...</td>
            </tr>

            <tr v-else-if="activeInThisOutlet.length === 0">
              <td class="px-6 py-5 text-gray-500" colspan="6">No active payment methods in this outlet.</td>
            </tr>

            <tr v-else v-for="m in activeInThisOutlet" :key="m.id" class="border-t">
              <td class="px-6 py-4 font-medium text-gray-900">
                <button class="text-left hover:underline" @click="goDetail(m)">
                  {{ m.name }}
                </button>
              </td>
              <td class="px-6 py-4">
                <span class="rounded-full border border-gray-200 bg-gray-50 px-2 py-1 text-xs font-medium text-gray-700">
                  {{ labelType(m.type) }}
                </span>
              </td>
              <td class="px-6 py-4">{{ m.sort_order }}</td>
              <td class="px-6 py-4">
                <span
                  class="inline-flex rounded-full px-2 py-1 text-xs font-medium"
                  :class="isActiveInOutlet(m) ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-gray-100 text-gray-600 border border-gray-200'">
                  {{ isActiveInOutlet(m) ? "Active" : "Inactive" }}
                </span>
              </td>
              <td class="px-6 py-4 text-xs text-gray-500">{{ fmtDate(m.updated_at) }}</td>
              <td class="px-6 py-4">
                <div class="flex justify-end gap-2">
                  <button
                    class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    @click="toggleOutletActive(m, false)"
                  >
                    Deactivate
                  </button>
                  <button
                    class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    @click="openEdit(m)"
                    v-if="canUpdate"
                  >
                    Edit
                  </button>
                  <button
                    class="rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
                    @click="askDelete(m)"
                    v-if="canDelete"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="flex flex-col gap-2 border-t border-gray-200 px-4 py-4 md:flex-row md:items-center md:justify-between">
        <div class="text-sm text-gray-600">
          Page {{ pagination.current_page }} of {{ pagination.last_page }} — Total {{ pagination.total }}
        </div>

        <div class="flex items-center gap-2">
          <button
            class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
            :disabled="loading || pagination.current_page <= 1"
            @click="goPage(pagination.current_page - 1)"
          >
            Prev
          </button>
          <button
            class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
            :disabled="loading || pagination.current_page >= pagination.last_page"
            @click="goPage(pagination.current_page + 1)"
          >
            Next
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Create/Edit -->
    <div v-if="modal.open" class="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
      <div class="w-full max-w-lg rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div class="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <h3 class="text-sm font-semibold text-gray-900">
            {{ modal.mode === "create" ? "New Payment Method" : "Edit Payment Method" }}
          </h3>
          <button class="rounded-lg p-2 text-gray-600 hover:bg-gray-100" @click="closeModal" aria-label="Close">
            <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 1 0-1.06-1.06L10 8.94 6.28 5.22Z" />
            </svg>
          </button>
        </div>

        <form class="space-y-4 px-5 py-5" @submit.prevent="submitModal">
          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Name</label>
            <input
              v-model.trim="modal.form.name"
              type="text"
              class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
              placeholder="Cash"
              required
            />
            <p v-if="modalFieldError('name')" class="mt-1 text-sm text-red-600">{{ modalFieldError("name") }}</p>
          </div>

          <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <label class="mb-1 block text-sm font-medium text-gray-700">Type</label>
              <select
                v-model="modal.form.type"
                class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
                required
              >
                <option v-for="t in PAYMENT_METHOD_TYPES" :key="t.key" :value="t.key">
                  {{ t.label }}
                </option>
              </select>
              <p v-if="modalFieldError('type')" class="mt-1 text-sm text-red-600">{{ modalFieldError("type") }}</p>
            </div>

            <div>
              <label class="mb-1 block text-sm font-medium text-gray-700">Sort order</label>
              <input
                v-model.number="modal.form.sort_order"
                type="number"
                min="0"
                class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
                placeholder="0"
              />
              <p v-if="modalFieldError('sort_order')" class="mt-1 text-sm text-red-600">
                {{ modalFieldError("sort_order") }}
              </p>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <input
              id="pm-active"
              v-model="modal.form.is_active"
              type="checkbox"
              class="h-4 w-4 rounded border-gray-300"
            />
            <label for="pm-active" class="text-sm text-gray-700">Active</label>
          </div>

          <div v-if="modal.banner" class="rounded-lg border p-3 text-sm"
               :class="modal.banner.type === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-green-200 bg-green-50 text-green-700'">
            {{ modal.banner.message }}
          </div>

          <div class="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              class="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
              @click="closeModal"
              :disabled="modal.loading"
            >
              Cancel
            </button>

            <button
              type="submit"
              class="rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-60"
              :disabled="modal.loading"
            >
              {{ modal.loading ? "Saving..." : "Save" }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Delete confirm -->
    <div v-if="deleteConfirm.open" class="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
      <div class="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div class="border-b border-gray-200 px-5 py-4">
          <h3 class="text-sm font-semibold text-gray-900">Delete Payment Method</h3>
        </div>
        <div class="px-5 py-4 text-sm text-gray-700">
          Yakin hapus <span class="font-semibold">{{ deleteConfirm.item?.name }}</span>?
        </div>
        <div class="flex items-center justify-end gap-2 border-t border-gray-200 px-5 py-4">
          <button
            class="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
            @click="deleteConfirm.open = false"
            :disabled="deleteConfirm.loading"
          >
            Cancel
          </button>
          <button
            class="rounded-lg bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
            @click="doDelete"
            :disabled="deleteConfirm.loading"
          >
            {{ deleteConfirm.loading ? "Deleting..." : "Delete" }}
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { api, extractApiError, toQueryParams } from "../lib/api";
import { useAuthStore } from "../stores/auth";
import { useOutletScopeStore } from "../stores/outletScope";
import { useOutletAutoReload } from "../composables/useOutletAutoReload";
import { can } from "../lib/ability";
import { PAYMENT_METHOD_TYPES } from "../lib/constants";

const router = useRouter();
const auth = useAuthStore();
const outletScope = useOutletScopeStore();

const canCreate = computed(() => can(auth.permissions, "payment_method.create"));
const canUpdate = computed(() => can(auth.permissions, "payment_method.update"));
const canDelete = computed(() => can(auth.permissions, "payment_method.delete"));

const scopeOkForOutletOps = computed(() => {
  if (auth.user?.outlet_id) return true;
  return outletScope.mode === 'ONE' && !!outletScope.outletId;
});

const activeOutletName = computed(() => {
  const id = auth.user?.outlet_id || (outletScope.mode === 'ONE' ? outletScope.outletId : null)
  if (!id) return '-'
  const o = (outletScope.outlets || []).find(x => String(x.id) === String(id))
  return o?.name || o?.display_name || 'Outlet'
})

// Backend list response provides `is_active_in_outlet` (boolean|null).
// Detail response may provide `outlets[0].pivot.is_active` depending on eager loads.
const isActiveInOutlet = (m) => {
  if (!m) return false
  if (m.is_active_in_outlet !== null && m.is_active_in_outlet !== undefined) {
    return !!m.is_active_in_outlet
  }
  const pivot = m?.outlets?.[0]?.pivot
  return pivot ? !!pivot.is_active : false
}

const globalMethods = computed(() => Array.isArray(items.value) ? items.value : [])
const activeInThisOutlet = computed(() => globalMethods.value.filter(m => isActiveInOutlet(m)))


const loading = ref(false);
const banner = ref(null);

// Tabs: 'global' | 'active'
const tab = ref('global')

const filters = reactive({
  q: "",
  type: "",
  is_active: "",
  per_page: 15,
  sort: "sort_order",
  dir: "asc",
  page: 1
});

const items = ref([]);
const pagination = reactive({
  current_page: 1,
  per_page: 15,
  total: 0,
  last_page: 1
});

const modal = reactive({
  open: false,
  mode: "create",
  loading: false,
  errors: {},
  banner: null,
  form: {
    id: "",
    name: "",
    type: "CASH",
    sort_order: 0,
    is_active: true
  }
});

const deleteConfirm = reactive({
  open: false,
  loading: false,
  item: null
});

function labelType(key) {
  const t = PAYMENT_METHOD_TYPES.find((x) => x.key === key);
  return t ? t.label : key;
}

function setBanner(type, message) {
  banner.value = { type, message };
  window.clearTimeout(setBanner._t);
  setBanner._t = window.setTimeout(() => (banner.value = null), 2500);
}

function fmtDate(iso) {
  if (!iso) return "-";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

function modalFieldError(field) {
  const e = modal.errors?.[field];
  return Array.isArray(e) ? e[0] : "";
}

function goDetail(m) {
  const q = (!auth.user?.outlet_id && outletScope.mode === 'ONE' && outletScope.outletId)
    ? { outlet_id: outletScope.outletId }
    : {};
  router.push({ name: "payment-method-detail", params: { id: m.id }, query: q });
}

async function toggleOutletActive(m, nextActive) {
  if (!m?.id) return
  if (!scopeOkForOutletOps.value) {
    setBanner('error', 'Pilih outlet terlebih dahulu.')
    return
  }

  try {
    const payload = { is_active: !!nextActive }

    // Backend fallback for admin environments where X-Outlet-Id is not propagated.
    if (!auth.user?.outlet_id && outletScope.mode === 'ONE' && outletScope.outletId) {
      payload.outlet_id = outletScope.outletId
    }

    await api.put(`/payment-methods/${m.id}/outlet-active`, payload)
    setBanner('success', nextActive ? 'Payment method activated' : 'Payment method deactivated')
    await load()
  } catch (err) {
    const e = extractApiError(err)
    setBanner('error', e.message)
  }
}

async function load() {
  loading.value = true;
  banner.value = null;

  try {
    const params = toQueryParams({
      q: filters.q,
      type: filters.type || null,
      is_active: filters.is_active === "" ? null : filters.is_active,
      page: filters.page,
      per_page: filters.per_page,
      sort: filters.sort,
      dir: filters.dir,
      // Fallback for environments where custom header may not propagate:
      // backend will accept outlet_id for admin only.
      outlet_id: !auth.user?.outlet_id && outletScope.mode === 'ONE' && outletScope.outletId ? outletScope.outletId : null,
    });

    const res = await api.get(`/payment-methods?${params.toString()}`);
    const data = res?.data?.data;

    items.value = Array.isArray(data?.items) ? data.items : [];
    pagination.current_page = data?.pagination?.current_page || 1;
    pagination.per_page = data?.pagination?.per_page || filters.per_page;
    pagination.total = data?.pagination?.total || 0;
    pagination.last_page = data?.pagination?.last_page || 1;
  } catch (err) {
    const e = extractApiError(err);
    setBanner("error", e.message);
  } finally {
    loading.value = false;
  }
}

function applyFilters() {
  filters.page = 1;
  load();
}

function resetFilters() {
  filters.q = "";
  filters.type = "";
  filters.is_active = "";
  filters.per_page = 15;
  filters.sort = "sort_order";
  filters.dir = "asc";
  filters.page = 1;
  load();
}

function goPage(p) {
  filters.page = p;
  load();
}

function openCreate() {
  modal.open = true;
  modal.mode = "create";
  modal.loading = false;
  modal.errors = {};
  modal.banner = null;
  modal.form = { id: "", name: "", type: "CASH", sort_order: 0, is_active: true };
}

function openEdit(m) {
  modal.open = true;
  modal.mode = "edit";
  modal.loading = false;
  modal.errors = {};
  modal.banner = null;
  modal.form = {
    id: m.id,
    name: m.name || "",
    type: m.type || "CASH",
    sort_order: Number.isFinite(m.sort_order) ? m.sort_order : 0,
    is_active: !!m.is_active
  };
}

function closeModal() {
  modal.open = false;
}

async function submitModal() {
  if (modal.mode === "create" && !canCreate.value) return;
  if (modal.mode === "edit" && !canUpdate.value) return;

  modal.loading = true;
  modal.errors = {};
  modal.banner = null;

  try {
    const payload = {
      name: modal.form.name,
      type: modal.form.type,
      sort_order: modal.form.sort_order ?? 0,
      is_active: !!modal.form.is_active
    };

    // Backend fallback: for admin, include outlet_id to avoid OUTLET_REQUIRED
    // if the custom header is not propagated by the environment.
    if (!auth.user?.outlet_id && outletScope.mode === 'ONE' && outletScope.outletId) {
      payload.outlet_id = outletScope.outletId;
    }

    if (modal.mode === "create") {
      await api.post("/payment-methods", payload);
      modal.banner = { type: "success", message: "Payment method created" };
    } else {
      await api.put(`/payment-methods/${modal.form.id}`, payload);
      modal.banner = { type: "success", message: "Payment method updated" };
    }

    await load();
    window.setTimeout(() => closeModal(), 350);
  } catch (err) {
    const e = extractApiError(err);
    if (e.code === "VALIDATION_ERROR" && e.errors) {
      modal.errors = e.errors;
      modal.banner = { type: "error", message: "Validation error" };
    } else {
      modal.banner = { type: "error", message: e.message };
    }
  } finally {
    modal.loading = false;
  }
}

function askDelete(m) {
  deleteConfirm.open = true;
  deleteConfirm.loading = false;
  deleteConfirm.item = m;
}

async function doDelete() {
  if (!canDelete.value || !deleteConfirm.item?.id) return;

  deleteConfirm.loading = true;
  try {
    const q = (!auth.user?.outlet_id && outletScope.mode === 'ONE' && outletScope.outletId)
      ? `?outlet_id=${encodeURIComponent(outletScope.outletId)}`
      : '';
    await api.delete(`/payment-methods/${deleteConfirm.item.id}${q}`);
    deleteConfirm.open = false;
    deleteConfirm.item = null;
    setBanner("success", "Payment method deleted");
    await load();
  } catch (err) {
    const e = extractApiError(err);
    setBanner("error", e.message);
  } finally {
    deleteConfirm.loading = false;
  }
}

onMounted(load);

// Auto refresh list when Admin switches outlet scope
useOutletAutoReload(() => {
  filters.page = 1;
  load();
});
</script>
