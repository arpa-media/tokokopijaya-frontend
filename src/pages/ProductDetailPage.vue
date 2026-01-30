<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
      <div>
        <div class="text-xs text-gray-500">
          <RouterLink to="/products" class="hover:underline">Products</RouterLink>
          <span class="mx-1">/</span>
          <span class="font-mono">{{ id }}</span>
        </div>
        <h1 class="mt-1 text-xl font-semibold text-gray-900">
          {{ product.name || "Product" }}
        </h1>
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          class="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
          @click="reload"
          :disabled="loading"
        >
          Reload
        </button>

        <button
          v-if="canUpdate"
          type="button"
          class="rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white hover:bg-gray-800 focus:outline-none focus:ring-4 focus:ring-gray-200 disabled:opacity-60"
          @click="saveAll"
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

    <!-- Tabs (Flowbite-style) -->
    <div class="rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div class="border-b border-gray-200 px-4 pt-4">
        <ul class="-mb-px flex flex-wrap text-sm font-medium text-gray-500">
          <li class="mr-2">
            <button
              class="inline-block rounded-t-lg border-b-2 p-4"
              :class="tab === 'product' ? 'border-gray-900 text-gray-900' : 'border-transparent hover:border-gray-300 hover:text-gray-700'"
              @click="tab = 'product'"
            >
              Product
            </button>
          </li>
          <li class="mr-2">
            <button
              class="inline-block rounded-t-lg border-b-2 p-4"
              :class="tab === 'variants' ? 'border-gray-900 text-gray-900' : 'border-transparent hover:border-gray-300 hover:text-gray-700'"
              @click="tab = 'variants'"
            >
              Variants
            </button>
          </li>
          <li class="mr-2">
            <button
              class="inline-block rounded-t-lg border-b-2 p-4"
              :class="tab === 'pricing' ? 'border-gray-900 text-gray-900' : 'border-transparent hover:border-gray-300 hover:text-gray-700'"
              @click="tab = 'pricing'"
            >
              Pricing
            </button>
          </li>
        </ul>
      </div>

      <div class="p-4 md:p-6">
        <!-- Product -->
        <div v-if="tab === 'product'" class="space-y-4">
          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label class="mb-1 block text-sm font-medium text-gray-700">Category</label>
              <select
                v-model="product.category_id"
                class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900 disabled:opacity-70"
                :disabled="!canUpdate || loading"
                required
              >
                <option value="" disabled>Select category</option>
                <option v-for="c in categories" :key="c.id" :value="String(c.id)">
                  {{ c.name }}
                </option>
              </select>
              <p v-if="fieldError('category_id')" class="mt-1 text-sm text-red-600">{{ fieldError('category_id') }}</p>
              <p v-else-if="localErrors.category_id" class="mt-1 text-sm text-red-600">{{ localErrors.category_id }}</p>
            </div>

            <div>
              <label class="mb-1 block text-sm font-medium text-gray-700">Product image (optional)</label>
              <div class="grid grid-cols-1 gap-3 md:grid-cols-3">
                <div class="md:col-span-2">
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/jpg,image/webp"
                    class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-sm text-gray-900 disabled:opacity-70"
                    @change="onImageChange"
                    :disabled="!canUpdate || loading || saving"
                  />
                  <p v-if="fieldError('image')" class="mt-1 text-sm text-red-600">{{ fieldError('image') }}</p>
                  <p class="mt-1 text-xs text-gray-500">Max 4MB. JPG/PNG/WebP.</p>
                </div>
                <div class="md:col-span-1">
                  <div class="flex h-24 w-full items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                    <img
                      v-if="currentImagePreview"
                      :src="currentImagePreview"
                      alt="Preview"
                      class="h-full w-full object-cover"
                    />
                    <div v-else class="text-xs text-gray-500">No image</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label class="mb-1 block text-sm font-medium text-gray-700">Name</label>
              <input
                v-model.trim="product.name"
                type="text"
                class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900 disabled:opacity-70"
                :disabled="!canUpdate || loading"
              />
              <p v-if="fieldError('name')" class="mt-1 text-sm text-red-600">{{ fieldError("name") }}</p>
            </div>

            <div>
              <label class="mb-1 block text-sm font-medium text-gray-700">Slug (optional)</label>
              <input
                v-model.trim="product.slug"
                type="text"
                class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 font-mono text-sm text-gray-900 focus:border-gray-900 focus:ring-gray-900 disabled:opacity-70"
                :disabled="!canUpdate || loading"
              />
              <p v-if="fieldError('slug')" class="mt-1 text-sm text-red-600">{{ fieldError("slug") }}</p>
            </div>
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Description</label>
            <textarea
              v-model.trim="product.description"
              rows="4"
              class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-gray-900 focus:ring-gray-900 disabled:opacity-70"
              :disabled="!canUpdate || loading"
            ></textarea>
            <p v-if="fieldError('description')" class="mt-1 text-sm text-red-600">{{ fieldError("description") }}</p>
          </div>

          <div class="flex items-center gap-2">
            <input
              id="active"
              v-model="product.is_active"
              type="checkbox"
              class="h-4 w-4 rounded border-gray-300"
              :disabled="!canUpdate || loading"
            />
            <label for="active" class="text-sm text-gray-700">Active</label>
          </div>
        </div>

        <!-- Variants -->
        <div v-else-if="tab === 'variants'" class="space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="text-sm font-semibold text-gray-900">Variants</h2>
            <button
              v-if="canUpdate"
              type="button"
              class="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
              @click="addVariant"
            >
              + Add Variant
            </button>
          </div>

          <div v-if="variants.length === 0" class="text-sm text-gray-500">
            No variants yet.
          </div>

          <div v-for="(v, idx) in variants" :key="v._key" class="rounded-xl border border-gray-200 p-4">
            <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div class="text-sm font-semibold text-gray-900">
                Variant #{{ idx + 1 }}
                <span class="ml-2 text-xs font-mono text-gray-500" v-if="v.id">{{ v.id }}</span>
              </div>
              <button
                v-if="canUpdate"
                type="button"
                class="rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
                @click="removeVariant(idx)"
              >
                Remove
              </button>
            </div>

            <div class="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label class="mb-1 block text-sm font-medium text-gray-700">Name</label>
                <input
                  v-model.trim="v.name"
                  type="text"
                  class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 disabled:opacity-70"
                  :disabled="!canUpdate || loading"
                  placeholder="Regular"
                />
              </div>
              <div class="flex items-center gap-2">
                <input
                  :id="`v-active-${idx}`"
                  v-model="v.is_active"
                  type="checkbox"
                  class="h-4 w-4 rounded border-gray-300"
                  :disabled="!canUpdate || loading"
                />
                <label :for="`v-active-${idx}`" class="text-sm text-gray-700">Active</label>
              </div>
              <div>
                <label class="mb-1 block text-sm font-medium text-gray-700">SKU</label>
                <input
                  v-model.trim="v.sku"
                  type="text"
                  class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 disabled:opacity-70"
                  :disabled="!canUpdate || loading"
                  placeholder="SKU-001"
                />
              </div>
              <div>
                <label class="mb-1 block text-sm font-medium text-gray-700">Barcode</label>
                <input
                  v-model.trim="v.barcode"
                  type="text"
                  class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 disabled:opacity-70"
                  :disabled="!canUpdate || loading"
                  placeholder="123456789"
                />
              </div>
            </div>

            <p class="mt-2 text-xs text-gray-500">
              Pricing dikelola di tab Pricing.
            </p>
          </div>
        </div>

        <!-- Pricing -->
        <div v-else class="space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="text-sm font-semibold text-gray-900">Pricing per Channel</h2>
            <div class="text-xs text-gray-500">Per-variant per-channel</div>
          </div>

          <div v-if="variants.length === 0" class="text-sm text-gray-500">
            Tambahkan variant dulu di tab Variants.
          </div>

          <div v-for="(v, idx) in variants" :key="v._key" class="rounded-xl border border-gray-200 p-4">
            <div class="mb-3 flex items-center justify-between">
              <div class="text-sm font-semibold text-gray-900">
                {{ v.name || `Variant #${idx + 1}` }}
              </div>
              <span class="text-xs font-mono text-gray-500" v-if="v.sku">{{ v.sku }}</span>
            </div>

            <div class="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div v-for="ch in SALES_CHANNELS" :key="ch.key">
                <label class="mb-1 block text-sm font-medium text-gray-700">{{ ch.label }}</label>
                <input
                  v-model.number="v.prices[ch.key]"
                  type="number"
                  min="0"
                  class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 disabled:opacity-70"
                  :disabled="!canUpdate || loading"
                  placeholder="0"
                />
              </div>
            </div>

            <p class="mt-2 text-xs text-gray-500">
              Kosongkan channel yang tidak dipakai (akan dihapus dari server saat save).
            </p>
          </div>

          <div v-if="!canUpdate" class="rounded-lg border border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-800">
            Kamu hanya punya akses melihat. Untuk mengubah butuh permission <span class="font-mono">product.update</span>.
          </div>
        </div>
      </div>
    </div>

    <div v-if="Object.keys(errors).length" class="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
      Ada error validasi. Periksa field yang kamu ubah.
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { useRoute } from "vue-router";
import { api, extractApiError, toQueryParams } from "../lib/api";
import { useAuthStore } from "../stores/auth";
import { useOutletScopeStore } from "../stores/outletScope";
import { can } from "../lib/ability";
import { SALES_CHANNELS } from "../lib/constants";

const route = useRoute();
const auth = useAuthStore();
const outletScope = useOutletScopeStore();

const id = computed(() => String(route.params.id || ""));
const canUpdate = computed(() => can(auth.permissions, "product.update"));

const tab = ref("product");
const loading = ref(false);
const saving = ref(false);
const banner = ref(null);
const errors = ref({});
const localErrors = reactive({ category_id: "" });

const categories = ref([]);

const imageFile = ref(null);
const imagePreviewUrl = ref("");

const product = reactive({
  id: "",
  category_id: "",
  name: "",
  slug: "",
  description: "",
  is_active: true,
  image_url: null
});

const currentImagePreview = computed(() => {
  if (imagePreviewUrl.value) return imagePreviewUrl.value;
  return product.image_url || "";
});

// local variants state (flatten prices into object by channel)
const variants = ref([]);

function setBanner(type, message) {
  banner.value = { type, message };
  window.clearTimeout(setBanner._t);
  setBanner._t = window.setTimeout(() => (banner.value = null), 2500);
}

function fieldError(field) {
  const e = errors.value?.[field];
  return Array.isArray(e) ? e[0] : "";
}

function normalizeVariant(v) {
  const prices = {};
  for (const ch of SALES_CHANNELS) prices[ch.key] = 0;

  if (Array.isArray(v.prices)) {
    for (const p of v.prices) {
      if (p?.channel) prices[p.channel] = Number(p.price || 0);
    }
  }
  return {
    _key: v.id || `${Date.now()}-${Math.random()}`,
    id: v.id || null,
    name: v.name || "",
    sku: v.sku || "",
    barcode: v.barcode || "",
    is_active: v.is_active ?? true,
    prices
  };
}

async function load() {
  loading.value = true;
  errors.value = {};
  banner.value = null;
  localErrors.category_id = "";

  try {
    // Backend fallback: also pass outlet_id for admin to avoid OUTLET_REQUIRED
    // if the custom header is not propagated by the environment.
    const qp = (!auth.user?.outlet_id && outletScope.mode === 'ONE' && outletScope.outletId)
      ? `?${toQueryParams({ outlet_id: outletScope.outletId }).toString()}`
      : '';

    const res = await api.get(`/products/${id.value}${qp}`);
    const payload = res?.data?.data;
    const p = payload?.data ? payload.data : payload;

    product.id = p.id;
    product.category_id = p.category_id ? String(p.category_id) : "";
    product.name = p.name || "";
    product.slug = p.slug || "";
    product.description = p.description || "";
    product.is_active = !!p.is_active;
    product.image_url = p.image_url || null;

    const vs = Array.isArray(p.variants) ? p.variants : [];
    variants.value = vs.map(normalizeVariant);
  } catch (err) {
    const e = extractApiError(err);
    setBanner("error", e.message);
  } finally {
    loading.value = false;
  }
}

async function loadCategories() {
  try {
    // keep it simple: load many categories for dropdown
    // backend ListCategoryRequest max per_page = 100 (422 if > 100)
    const params = toQueryParams({ page: 1, per_page: 100, sort: "sort_order", dir: "asc" });
    const res = await api.get(`/categories?${params.toString()}`);
    const data = res?.data?.data;
    categories.value = Array.isArray(data?.items) ? data.items : [];
  } catch {
    categories.value = [];
  }
}

function onImageChange(e) {
  const file = e?.target?.files?.[0] || null;
  imageFile.value = file;

  if (imagePreviewUrl.value) {
    try { URL.revokeObjectURL(imagePreviewUrl.value); } catch {}
    imagePreviewUrl.value = "";
  }

  if (file) {
    imagePreviewUrl.value = URL.createObjectURL(file);
  }
}

async function reload() {
  await load();
}
function addVariant() {
  variants.value.push(
    normalizeVariant({
      id: null,
      name: "Regular",
      sku: "",
      barcode: "",
      is_active: true,
      prices: [{ channel: "DINE_IN", price: 0 }]
    })
  );
  tab.value = "variants";
}

function removeVariant(idx) {
  variants.value.splice(idx, 1);
}

function buildPayload() {
  // backend expects variants array with prices array of {channel, price}
  const mappedVariants = variants.value.map((v) => {
    const prices = [];
    for (const ch of SALES_CHANNELS) {
      const val = Number(v.prices[ch.key] || 0);
      // treat 0 as "not provided"? we keep 0 allowed as valid price.
      // UX rule: if user leaves empty => becomes 0 due to v-model.number. We'll include 0.
      prices.push({ channel: ch.key, price: val });
    }

    return {
      ...(v.id ? { id: v.id } : {}),
      name: v.name,
      sku: v.sku || null,
      barcode: v.barcode || null,
      is_active: !!v.is_active,
      prices
    };
  });

  return {
    category_id: product.category_id || null,
    name: product.name,
    slug: product.slug || null,
    description: product.description || null,
    is_active: !!product.is_active,
    variants: mappedVariants
  };
}

function appendFormData(fd, data, parentKey = "") {
  if (data === null || data === undefined) return;

  if (data instanceof File) {
    fd.append(parentKey, data);
    return;
  }

  if (Array.isArray(data)) {
    data.forEach((val, idx) => {
      const key = parentKey ? `${parentKey}[${idx}]` : String(idx);
      appendFormData(fd, val, key);
    });
    return;
  }

  if (typeof data === "object") {
    Object.entries(data).forEach(([k, v]) => {
      const key = parentKey ? `${parentKey}[${k}]` : k;
      appendFormData(fd, v, key);
    });
    return;
  }

  // primitives (normalize booleans for Laravel boolean validation)
  if (typeof data === "boolean") {
    fd.append(parentKey, data ? "1" : "0");
    return;
  }

  fd.append(parentKey, String(data));
}



async function saveAll() {
  if (!canUpdate.value) return;

  saving.value = true;
  errors.value = {};
  banner.value = null;
  localErrors.category_id = "";

  if (!product.category_id) {
    localErrors.category_id = "Category is required.";
    saving.value = false;
    return;
  }

  try {
    const payload = buildPayload();

    // Backend fallback: for admin, include outlet_id to avoid OUTLET_REQUIRED
    // if the custom header is not propagated by the environment.
    if (!auth.user?.outlet_id && outletScope.mode === 'ONE' && outletScope.outletId) {
      payload.outlet_id = outletScope.outletId;
    }

    let res;
    if (imageFile.value) {
      // Use POST + _method=PUT for reliable multipart handling
      const fd = new FormData();
      fd.append("_method", "PUT");
      appendFormData(fd, payload);
      fd.append("image", imageFile.value);
      res = await api.post(`/products/${id.value}`, fd);
    } else {
      res = await api.put(`/products/${id.value}`, payload);
    }

    // Refresh local state from server response (if backend returns full product)
    const p = res?.data?.data;
    const data = p?.data ? p.data : p;

    product.name = data?.name || product.name;
    product.category_id = data?.category_id ? String(data.category_id) : product.category_id;
    product.slug = data?.slug || product.slug;
    product.description = data?.description || product.description;
    product.is_active = !!data?.is_active;
    product.image_url = data?.image_url || product.image_url;

    if (Array.isArray(data?.variants)) {
      variants.value = data.variants.map(normalizeVariant);
    }

    // clear image local state after successful save
    imageFile.value = null;
    if (imagePreviewUrl.value) {
      try { URL.revokeObjectURL(imagePreviewUrl.value); } catch {}
      imagePreviewUrl.value = "";
    }

    setBanner("success", "Product updated");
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
onMounted(loadCategories);
</script>
