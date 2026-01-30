<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 class="text-xl font-semibold text-gray-900">Products</h1>
        <p class="mt-1 text-sm text-gray-600">
          Kelola produk, variant, dan pricing per channel.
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
          + New Product
        </button>
      </div>
    </div>

    <div
      v-if="!scopeOkForOutletOps"
      class="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"
    >
      Mode <span class="font-semibold">All Outlets</span> tidak bisa dipakai untuk kelola Product (pricing/variant bersifat per outlet).
      Pilih salah satu outlet di selector topbar.
    </div>

    <div v-else class="rounded-lg border border-gray-200 bg-white p-3 text-sm text-gray-700">
      Outlet aktif sekarang: <span class="font-semibold">{{ activeOutletName }}</span>
    </div>

    <!-- Filters -->
    <div class="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm md:p-6">
      <div class="grid grid-cols-1 gap-3 md:grid-cols-4">
        <div class="md:col-span-2">
          <label class="mb-1 block text-sm font-medium text-gray-700">Search</label>
          <input
            v-model.trim="filters.q"
            type="text"
            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
            placeholder="Search name/slug..."
            @keyup.enter="applyFilters"
          />
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Sort</label>
          <select
            v-model="filters.sort"
            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
          >
            <option value="name">Name</option>
            <option value="created_at">Created</option>
            <option value="updated_at">Updated</option>
            <option value="is_active">Active</option>
          </select>
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-gray-700">Direction</label>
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

    <!-- Table -->
    <div class="flex items-center gap-2">
      <button
        type="button"
        class="rounded-lg px-4 py-2 text-sm font-semibold border"
        :class="tab === 'global' ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'"
        @click="tab = 'global'"
      >
        Global Products
      </button>
      <button
        type="button"
        class="rounded-lg px-4 py-2 text-sm font-semibold border"
        :class="tab === 'active' ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'"
        @click="tab = 'active'"
      >
        Active (Outlet)
      </button>
    </div>

    <div v-if="tab === 'global'">
    <div class="text-sm font-semibold text-gray-900">Global Products</div>
    <div class="rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm text-gray-700">
          <thead class="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th class="px-6 py-4">Name</th>
              <th class="px-6 py-4">Slug</th>
              <th class="px-6 py-4">Active (Outlet)</th>
              <th class="px-6 py-4">Updated</th>
              <th class="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td class="px-6 py-5" colspan="5">Loading...</td>
            </tr>

            <tr v-else-if="items.length === 0">
              <td class="px-6 py-5 text-gray-500" colspan="5">No products found.</td>
            </tr>

            <tr
              v-else
              v-for="p in items"
              :key="p.id"
              class="border-t hover:bg-gray-50"
            >
              <td class="px-6 py-4 font-medium text-gray-900">
                <button class="text-left hover:underline" @click="goDetail(p)">
                  {{ p.name }}
                </button>
              </td>
              <td class="px-6 py-4 font-mono text-xs">{{ p.slug }}</td>
              <td class="px-6 py-4">
                <span
                  class="inline-flex rounded-full px-2 py-1 text-xs font-medium"
                  :class="isActiveInOutlet(p) ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-gray-100 text-gray-600 border border-gray-200'">
                  {{ isActiveInOutlet(p) ? "Active" : "Inactive" }}
                </span>
              </td>
              <td class="px-6 py-4 text-xs text-gray-500">{{ fmtDate(p.updated_at) }}</td>
              <td class="px-6 py-4">
                <div class="flex justify-end gap-2">
                  <button
                    class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    @click="toggleOutletActive(p, false)"
                    v-if="isActiveInOutlet(p)"
                  >
                    Deactivate
                  </button>
                  <button
                    class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    @click="toggleOutletActive(p, true)"
                    v-else
                  >
                    Activate
                  </button>
                  <button
                    class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    @click="goDetail(p)"
                  >
                    Manage
                  </button>
                  <button
                    v-if="canDelete"
                    class="rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
                    @click="askDelete(p)"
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

    </div>

    <!-- ACTIVE TAB -->
<div v-if="tab === 'active'">
  <div class="text-sm font-semibold text-gray-900 mb-2">
    Active Products (Outlet)
  </div>

  <div class="rounded-2xl border border-gray-200 bg-white shadow-sm">
    <div class="overflow-x-auto">
      <table class="w-full text-left text-sm text-gray-700">
        <thead class="bg-gray-50 text-xs uppercase text-gray-500">
          <tr>
            <th class="px-6 py-4">Name</th>
            <th class="px-6 py-4">Slug</th>
            <th class="px-6 py-4">Active (Outlet)</th>
            <th class="px-6 py-4">Updated</th>
            <th class="px-6 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td class="px-6 py-5" colspan="5">Loading...</td>
          </tr>

          <tr v-else-if="activeInThisOutlet.length === 0">
            <td class="px-6 py-5 text-gray-500" colspan="5">
              No active products in this outlet.
            </td>
          </tr>

          <tr
            v-else
            v-for="p in activeInThisOutlet"
            :key="p.id"
            class="border-t hover:bg-gray-50"
          >
            <td class="px-6 py-4 font-medium text-gray-900">
              <button class="text-left hover:underline" @click="goDetail(p)">
                {{ p.name }}
              </button>
            </td>
            <td class="px-6 py-4 font-mono text-xs">{{ p.slug }}</td>
            <td class="px-6 py-4">
              <span
                class="inline-flex rounded-full px-2 py-1 text-xs font-medium"
                :class="isActiveInOutlet(p)
                  ? 'bg-green-50 text-green-700 border border-green-200'
                  : 'bg-gray-100 text-gray-600 border border-gray-200'"
              >
                {{ isActiveInOutlet(p) ? 'Active' : 'Inactive' }}
              </span>
            </td>
            <td class="px-6 py-4 text-xs text-gray-500">
              {{ fmtDate(p.updated_at) }}
            </td>
            <td class="px-6 py-4">
              <div class="flex justify-end gap-2">
                <button
                  v-if="isActiveInOutlet(p)"
                  class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  @click="toggleOutletActive(p, false)"
                >
                  Deactivate
                </button>

                <button
                  v-else
                  class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  @click="toggleOutletActive(p, true)"
                >
                  Activate
                </button>

                <button
                  class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  @click="goDetail(p)"
                >
                  Manage
                </button>

                <button
                  v-if="canDelete"
                  class="rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
                  @click="askDelete(p)"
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
    <div
      class="flex flex-col gap-2 border-t border-gray-200 px-4 py-4
             md:flex-row md:items-center md:justify-between"
    >
      <div class="text-sm text-gray-600">
        Page {{ pagination.current_page }} of {{ pagination.last_page }}
        — Total {{ pagination.total }}
      </div>

      <div class="flex items-center gap-2">
        <button
          class="rounded-lg border border-gray-200 bg-white px-3 py-2
                 text-sm font-medium text-gray-700 hover:bg-gray-50
                 disabled:opacity-60"
          :disabled="loading || pagination.current_page <= 1"
          @click="goPage(pagination.current_page - 1)"
        >
          Prev
        </button>

        <button
          class="rounded-lg border border-gray-200 bg-white px-3 py-2
                 text-sm font-medium text-gray-700 hover:bg-gray-50
                 disabled:opacity-60"
          :disabled="loading || pagination.current_page >= pagination.last_page"
          @click="goPage(pagination.current_page + 1)"
        >
          Next
        </button>
      </div>
    </div>
  </div>
</div>


    <!-- Create modal (minimal) -->
    <div v-if="createModal.open" class="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
      <div class="w-full max-w-lg rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div class="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <h3 class="text-sm font-semibold text-gray-900">New Product (Quick)</h3>
          <button class="rounded-lg p-2 text-gray-600 hover:bg-gray-100" @click="closeCreate" aria-label="Close">
            <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 1 0-1.06-1.06L10 8.94 6.28 5.22Z" />
            </svg>
          </button>
        </div>

        <form class="space-y-4 px-5 py-5" @submit.prevent="submitCreate">
          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Product name</label>
            <input
              v-model.trim="createModal.form.name"
              type="text"
              class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
              placeholder="Es Teh"
              required
            />
            <p v-if="createFieldError('name')" class="mt-1 text-sm text-red-600">{{ createFieldError("name") }}</p>
          </div>

          <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <label class="mb-1 block text-sm font-medium text-gray-700">Variant name</label>
              <input
                v-model.trim="createModal.form.variant_name"
                type="text"
                class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
                placeholder="Regular"
                required
              />
              <p v-if="createFieldError('variants.0.name')" class="mt-1 text-sm text-red-600">
                {{ createFieldError("variants.0.name") }}
              </p>
            </div>

            <div>
              <label class="mb-1 block text-sm font-medium text-gray-700">Dine-in price</label>
              <input
                v-model.number="createModal.form.price_dine_in"
                type="number"
                min="0"
                class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
                placeholder="5000"
                required
              />
              <p v-if="createFieldError('variants.0.prices.0.price')" class="mt-1 text-sm text-red-600">
                {{ createFieldError("variants.0.prices.0.price") }}
              </p>
            </div>
          </div>

          <div v-if="createModal.banner" class="rounded-lg border p-3 text-sm"
               :class="createModal.banner.type === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-green-200 bg-green-50 text-green-700'">
            {{ createModal.banner.message }}
          </div>

          <div class="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              class="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
              @click="closeCreate"
              :disabled="createModal.loading"
            >
              Cancel
            </button>

            <button
              type="submit"
              class="rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-60"
              :disabled="createModal.loading"
            >
              {{ createModal.loading ? "Saving..." : "Create" }}
            </button>
          </div>

          <p class="text-xs text-gray-500">
            Setelah dibuat, kamu bisa kelola semua variant & pricing di halaman Manage.
          </p>
        </form>
      </div>
    </div>

    <!-- Delete confirm -->
    <div v-if="deleteConfirm.open" class="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
      <div class="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div class="border-b border-gray-200 px-5 py-4">
          <h3 class="text-sm font-semibold text-gray-900">Delete Product</h3>
        </div>
        <div class="px-5 py-4 text-sm text-gray-700">
          Yakin hapus produk <span class="font-semibold">{{ deleteConfirm.item?.name }}</span>?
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
import { formatRp } from "../stores/cartStore";

const router = useRouter();
const auth = useAuthStore();
const outletScope = useOutletScopeStore();

const tab = ref('global');

const canCreate = computed(() => can(auth.permissions, "product.create"));
const canDelete = computed(() => can(auth.permissions, "product.delete"));

// Active outlet label (admin-only; cashier outlet locked)
const activeOutletName = computed(() => {
  if (auth.user?.outlet?.name) return auth.user.outlet.name
  if (auth.user?.outlet_id) return auth.user.outlet_id
  if (outletScope.mode === 'ONE' && outletScope.outletName) return outletScope.outletName
  if (outletScope.mode === 'ONE' && outletScope.outletId) return outletScope.outletId
  return '-'
})

// Read outlet pivot state from API response shape
const isActiveInOutlet = (p) => {
  // ProductResource in patch returns `is_active_in_outlet` and/or `outlets[0].pivot.is_active`
  if (!p) return false
  if (typeof p.is_active_in_outlet === 'boolean') return p.is_active_in_outlet
  const o = Array.isArray(p.outlets) ? p.outlets[0] : null
  const pv = o?.pivot
  if (pv && typeof pv.is_active === 'boolean') return pv.is_active
  return false
}

const activeInThisOutlet = computed(() => (Array.isArray(items.value) ? items.value : []).filter((p) => isActiveInOutlet(p)))

const scopeOkForOutletOps = computed(() => {
  // Cashier/manager: locked to outlet
  if (auth.user?.outlet_id) return true;
  // Admin: must select a specific outlet for product ops (pricing per outlet)
  return outletScope.mode === 'ONE' && !!outletScope.outletId;
});

const loading = ref(false);
const banner = ref(null);

const filters = reactive({
  q: "",
  per_page: 15,
  sort: "name",
  dir: "asc",
  page: 1
});

const items = ref([]);
const addonsMaster = ref([]);
const pagination = reactive({
  current_page: 1,
  per_page: 15,
  total: 0,
  last_page: 1
});

const createModal = reactive({
  open: false,
  loading: false,
  errors: {},
  banner: null,
  form: {
    name: "",
    variant_name: "Regular",
    price_dine_in: 0,
    addon_ids: []
  }
});

const deleteConfirm = reactive({
  open: false,
  loading: false,
  item: null
});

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

function goDetail(p) {
  router.push({ name: "product-detail", params: { id: p.id } });
}

async function toggleOutletActive(p, nextActive) {
  if (!p?.id) return
  if (!scopeOkForOutletOps.value) {
    setBanner('error', 'Pilih outlet terlebih dahulu.')
    return
  }

  try {
    const payload = { is_active: !!nextActive }
    // Fallback for admin if custom header is not propagated
    if (!auth.user?.outlet_id && outletScope.mode === 'ONE' && outletScope.outletId) {
      payload.outlet_id = outletScope.outletId
    }

    await api.put(`/products/${p.id}/outlet-active`, payload)
    setBanner('success', payload.is_active ? 'Product activated' : 'Product deactivated')
    await load()
  } catch (err) {
    const e = extractApiError(err)
    setBanner('error', e.message)
  }
}

async function loadAddonsMaster() {
  try {
    const res = await api.get('/addons', { params: { per_page: 200, sort: 'name', dir: 'asc', is_active: true } })
    addonsMaster.value = res?.data?.data?.items || []
  } catch (e) {
    addonsMaster.value = []
  }
}

async function load() {
  loading.value = true;
  banner.value = null;

  try {
    const params = toQueryParams({
      q: filters.q,
      page: filters.page,
      per_page: filters.per_page,
      sort: filters.sort,
      dir: filters.dir,
      with_variants: 0,
      outlet_id: (!auth.user?.outlet_id && outletScope.mode === 'ONE' && outletScope.outletId) ? outletScope.outletId : null
    });

    const res = await api.get(`/products?${params.toString()}`);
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
  filters.per_page = 15;
  filters.sort = "name";
  filters.dir = "asc";
  filters.page = 1;
  load();
}

function goPage(p) {
  filters.page = p;
  load();
}

function openCreate() {
  createModal.open = true;
  createModal.loading = false;
  createModal.errors = {};
  createModal.banner = null;
  createModal.form = { name: "", variant_name: "Regular", price_dine_in: 0 };
}

function closeCreate() {
  createModal.open = false;
}

function createFieldError(field) {
  const e = createModal.errors?.[field];
  return Array.isArray(e) ? e[0] : "";
}

async function submitCreate() {
  if (!canCreate.value) return;

  createModal.loading = true;
  createModal.errors = {};
  createModal.banner = null;

  try {
    const payload = {
      name: createModal.form.name,
      addon_ids: Array.isArray(createModal.form.addon_ids) ? createModal.form.addon_ids : [],
      variants: [
        {
          name: createModal.form.variant_name || "Regular",
          prices: [
            { channel: "DINE_IN", price: Number(createModal.form.price_dine_in || 0) }
          ]
        }
      ]
    };

    // Backend fallback: for admin, include outlet_id to avoid OUTLET_REQUIRED
    // if the custom header is not propagated by the environment.
    if (!auth.user?.outlet_id && outletScope.mode === 'ONE' && outletScope.outletId) {
      payload.outlet_id = outletScope.outletId;
    }

    const res = await api.post("/products", payload);
    const productId = res?.data?.data?.id;

    createModal.banner = { type: "success", message: "Product created" };
    await load();

    window.setTimeout(() => {
      closeCreate();
      if (productId) router.push({ name: "product-detail", params: { id: productId } });
    }, 350);
  } catch (err) {
    const e = extractApiError(err);
    if (e.code === "VALIDATION_ERROR" && e.errors) {
      createModal.errors = e.errors;
      createModal.banner = { type: "error", message: "Validation error" };
    } else {
      createModal.banner = { type: "error", message: e.message };
    }
  } finally {
    createModal.loading = false;
  }
}

function askDelete(p) {
  deleteConfirm.open = true;
  deleteConfirm.loading = false;
  deleteConfirm.item = p;
}

async function doDelete() {
  if (!canDelete.value || !deleteConfirm.item?.id) return;

  deleteConfirm.loading = true;
  try {
    await api.delete(`/products/${deleteConfirm.item.id}`);
    deleteConfirm.open = false;
    deleteConfirm.item = null;
    setBanner("success", "Product deleted");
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
