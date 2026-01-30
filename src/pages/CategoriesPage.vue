<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 class="text-xl font-semibold text-gray-900">Categories</h1>
        <p class="mt-1 text-sm text-gray-600">
          Kelola kategori produk per outlet (Fase 1).
        </p>
      </div>

      <div class="flex items-center gap-2">
        <button
          v-if="canCreate"
          type="button"
          class="rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white hover:bg-gray-800 focus:outline-none focus:ring-4 focus:ring-gray-200"
          @click="openCreate"
        >
          + New Category
        </button>
      </div>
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
            <option value="sort_order">Sort order</option>
            <option value="created_at">Created</option>
            <option value="updated_at">Updated</option>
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
    <div class="rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm text-gray-700">
          <thead class="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th class="px-6 py-4">Name</th>
              <th class="px-6 py-4">Slug</th>
              <th class="px-6 py-4">Kind</th>
              <th class="px-6 py-4">Sort</th>
              <th class="px-6 py-4">Updated</th>
              <th class="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td class="px-6 py-5" colspan="6">Loading...</td>
            </tr>

            <tr v-else-if="items.length === 0">
              <td class="px-6 py-5 text-gray-500" colspan="6">No categories found.</td>
            </tr>

            <tr v-else v-for="c in items" :key="c.id" class="border-t">
              <td class="px-6 py-4 font-medium text-gray-900">{{ c.name }}</td>
              <td class="px-6 py-4 font-mono text-xs">{{ c.slug }}</td>
              <td class="px-6 py-4">
                <span class="inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-extrabold"
                      :class="c.kind==='FOOD' ? 'border-amber-200 bg-amber-50 text-amber-700' : c.kind==='DRINK' ? 'border-blue-200 bg-blue-50 text-blue-700' : 'border-gray-200 bg-gray-50 text-gray-600'">
                  {{ c.kind || 'OTHER' }}
                </span>
              </td>
              <td class="px-6 py-4">{{ c.sort_order }}</td>
              <td class="px-6 py-4 text-xs text-gray-500">{{ fmtDate(c.updated_at) }}</td>
              <td class="px-6 py-4">
                <div class="flex justify-end gap-2">
                  <button
                    v-if="canUpdate"
                    class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    @click="openEdit(c)"
                  >
                    Edit
                  </button>
                  <button
                    v-if="canDelete"
                    class="rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
                    @click="askDelete(c)"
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

    <!-- Modal (Create/Edit) -->
    <div v-if="modal.open" class="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
      <div class="w-full max-w-lg rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div class="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <h3 class="text-sm font-semibold text-gray-900">
            {{ modal.mode === "create" ? "New Category" : "Edit Category" }}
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
              placeholder="Makanan"
              required
            />
            <p v-if="modalFieldError('name')" class="mt-1 text-sm text-red-600">{{ modalFieldError("name") }}</p>
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Slug (optional)</label>
            <input
              v-model.trim="modal.form.slug"
              type="text"
              class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 font-mono text-sm text-gray-900 focus:border-gray-900 focus:ring-gray-900"
              placeholder="makanan"
            />
            <p class="mt-1 text-xs text-gray-500">
              Kosongkan untuk auto-generate dari name.
            </p>
            <p v-if="modalFieldError('slug')" class="mt-1 text-sm text-red-600">{{ modalFieldError("slug") }}</p>
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Category Kind</label>
            <select
              v-model="modal.form.kind"
              class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900"
            >
              <option value="OTHER">Other</option>
              <option value="FOOD">Food (Makanan)</option>
              <option value="DRINK">Drink (Minuman)</option>
            </select>
            <p class="mt-1 text-xs text-gray-500">Dipakai untuk Print BAR / Print TABLE.</p>
            <p v-if="modalFieldError('kind')" class="mt-1 text-sm text-red-600">{{ modalFieldError('kind') }}</p>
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
          <h3 class="text-sm font-semibold text-gray-900">Delete Category</h3>
        </div>
        <div class="px-5 py-4 text-sm text-gray-700">
          Yakin hapus kategori <span class="font-semibold">{{ deleteConfirm.item?.name }}</span>?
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
import { api, extractApiError, toQueryParams } from "../lib/api";
import { useAuthStore } from "../stores/auth";
import { can } from "../lib/ability";

const auth = useAuthStore();

const canCreate = computed(() => can(auth.permissions, "category.create"));
const canUpdate = computed(() => can(auth.permissions, "category.update"));
const canDelete = computed(() => can(auth.permissions, "category.delete"));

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
const pagination = reactive({
  current_page: 1,
  per_page: 15,
  total: 0,
  last_page: 1
});

const modal = reactive({
  open: false,
  mode: "create", // create|edit
  loading: false,
  errors: {},
  banner: null,
  form: {
    id: "",
    name: "",
    slug: "",
    sort_order: 0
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
    const d = new Date(iso);
    return d.toLocaleString();
  } catch {
    return iso;
  }
}

function modalFieldError(field) {
  const e = modal.errors?.[field];
  return Array.isArray(e) ? e[0] : "";
}

function openCreate() {
  modal.open = true;
  modal.mode = "create";
  modal.loading = false;
  modal.errors = {};
  modal.banner = null;
  modal.form = { id: "", name: "", slug: "", kind: "OTHER", sort_order: 0 };
}

function openEdit(c) {
  modal.open = true;
  modal.mode = "edit";
  modal.loading = false;
  modal.errors = {};
  modal.banner = null;
  modal.form = {
    id: c.id,
    name: c.name || "",
    slug: c.slug || "",
    kind: c.kind || "OTHER",
    sort_order: Number.isFinite(c.sort_order) ? c.sort_order : 0
  };
}

function closeModal() {
  modal.open = false;
}

function askDelete(c) {
  deleteConfirm.open = true;
  deleteConfirm.loading = false;
  deleteConfirm.item = c;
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
      dir: filters.dir
    });

    const res = await api.get(`/categories?${params.toString()}`);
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

async function submitModal() {
  if (modal.mode === "create" && !canCreate.value) return;
  if (modal.mode === "edit" && !canUpdate.value) return;

  modal.loading = true;
  modal.errors = {};
  modal.banner = null;

  try {
    const payload = {
      name: modal.form.name,
      slug: modal.form.slug || null,
      kind: modal.form.kind || 'OTHER',
      sort_order: modal.form.sort_order ?? 0
    };

    if (modal.mode === "create") {
      await api.post("/categories", payload);
      modal.banner = { type: "success", message: "Category created" };
    } else {
      await api.put(`/categories/${modal.form.id}`, payload);
      modal.banner = { type: "success", message: "Category updated" };
    }

    // Refresh list
    await load();

    // Close modal shortly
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

async function doDelete() {
  if (!canDelete.value || !deleteConfirm.item?.id) return;

  deleteConfirm.loading = true;
  try {
    await api.delete(`/categories/${deleteConfirm.item.id}`);
    deleteConfirm.open = false;
    deleteConfirm.item = null;
    setBanner("success", "Category deleted");
    await load();
  } catch (err) {
    const e = extractApiError(err);
    setBanner("error", e.message);
  } finally {
    deleteConfirm.loading = false;
  }
}

onMounted(load);
</script>
