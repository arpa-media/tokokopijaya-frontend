<template>
  <section class="flex-1 min-w-0 bg-gray-50 flex flex-col min-h-0 overflow-hidden">
    <!-- Header (fixed) -->
    <div class="shrink-0 px-2 py-2 border-b bg-white">
      <div class="flex items-center gap-2">
        <input
          v-model="q"
          type="text"
          placeholder="Search..."
          class="h-10 w-full rounded-lg border px-3 text-sm"
        />

        <button
          class="h-10 px-3 rounded-lg border text-sm font-semibold active:scale-[0.99]"
          @click="refresh"
        >
          ↻
        </button>

        <slot name="actions" />
      </div>
    </div>

    <!-- Content (scrolls) -->
    <div class="flex-1 min-h-0 overflow-y-auto p-2 md:p-3">
      <div v-if="cart.loading.products" class="text-sm text-gray-500 p-3">Loading products...</div>
      <div v-else-if="filtered.length === 0" class="text-sm text-gray-500 p-3">No products.</div>

      <div class="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2">
        <button
          v-for="p in filtered"
          :key="p.id"
          class="group rounded-xl border bg-white overflow-hidden active:scale-[0.99]"
          :class="isUnavailable(p) ? 'opacity-60 pointer-events-none' : ''"
          @click="() => !isUnavailable(p) && cart.tapProduct(p)"
        >
          <!-- Image area (square) -->
          <div class="relative w-full aspect-square bg-gray-100">
            <img
              v-if="p.image_url && !isBrokenImage(p.id)"
              :src="p.image_url"
              :alt="p.name"
              class="absolute inset-0 h-full w-full object-cover"
              loading="lazy"
              @error="onImageError(p.id)"
            />

            <!-- NO IMAGE overlay (missing or failed) -->
            <div
              v-else
              class="absolute inset-0 flex items-center justify-center bg-gray-200 text-xs font-semibold text-gray-700"
            >
              NO IMAGE
            </div>

            <!-- UNAVAILABLE overlay (no price for current channel) -->
            <div
              v-if="isUnavailable(p)"
              class="absolute inset-0 flex items-center justify-center bg-red-600/70 text-xs font-extrabold text-white"
            >
              UNAVAILABLE
            </div>

            <!-- price badge -->
            <div
              class="absolute top-1.5 right-1.5 rounded-lg bg-black/55 px-2 py-1 text-[11px] font-bold text-white"
            >
              {{ priceLabel(p) }}
            </div>
          </div>

          <!-- Name strip bottom -->
          <div class="bg-gray-100 border-t px-2 py-2">
            <div class="text-[12px] font-semibold text-gray-900 line-clamp-1">
              {{ p.name }}
            </div>
          </div>
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useCartStore, formatRp } from '@/stores/cartStore'

const cart = useCartStore()
const q = ref('')

// Track broken images (404 / failed load)
const brokenImageIds = ref(new Set())

function onImageError(id) {
  if (!id) return
  const next = new Set(brokenImageIds.value)
  next.add(String(id))
  brokenImageIds.value = next
}

function isBrokenImage(id) {
  if (!id) return true
  return brokenImageIds.value.has(String(id))
}

// ✅ Single source: store getter sudah handle category + searchQuery + favourite order
const products = computed(() => cart.productsFilteredByCategory || [])

const filtered = computed(() => {
  const list = products.value
  const s = q.value.trim().toLowerCase()
  if (!s) return list
  return list.filter((p) => String(p?.name || '').toLowerCase().includes(s))
})

function minPrice(p) {
  const variants = (p?.variants || []).filter((v) => v.is_active !== false)

  const prices = variants
    .map((v) => {
      const row = (v?.prices || []).find((x) => x.channel === cart.channel)
      return row ? Number(row.price || 0) : 0
    })
    .filter((x) => x > 0)

  return prices.length ? Math.min(...prices) : 0
}

function isUnavailable(p) {
  return minPrice(p) <= 0
}

function priceLabel(p) {
  const m = minPrice(p)
  if (!m) return 'Harga belum di-set'
  const sellableCount = (p?.variants || []).filter((v) => v.is_active !== false).length
  return sellableCount > 1 ? `Mulai Rp ${formatRp(m)}` : `Rp ${formatRp(m)}`
}

async function refresh() {
  await cart.loadProducts()
}
</script>
