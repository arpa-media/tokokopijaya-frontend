<template>
  <div v-if="cart.ui?.sort?.open" class="fixed inset-0 z-50">
    <!-- BACKDROP -->
    <div class="absolute inset-0 bg-black/40" @click="cart.closeSort()" />

    <!-- MODAL -->
    <div
      class="absolute left-1/2 top-1/2 w-[92vw] max-w-screen-sm
             -translate-x-1/2 -translate-y-1/2
             rounded-2xl bg-white
             shadow-[0_18px_60px_rgba(0,0,0,0.25)]
             overflow-hidden"
      @click.stop
    >
      <!-- HEADER -->
      <div class="flex items-center justify-between px-4 py-3 border-b">
        <div class="font-extrabold tracking-tight text-base">SORT / Favourite</div>
        <button
          class="h-10 w-10 rounded-xl border text-xl leading-none active:scale-[0.98]"
          @click.stop="cart.closeSort()"
        >
          ×
        </button>
      </div>

      <!-- SUBHEADER -->
      <div class="px-4 py-2 border-b bg-gray-50">
        <div class="text-xs text-gray-600">
          Checklist untuk masuk Favourite. Atur urutan dengan ▲▼.
        </div>
      </div>

      <!-- BODY -->
      <div class="max-h-[65vh] overflow-auto">
        <!-- SELECTED -->
        <div class="px-3 pt-3">
          <div class="flex items-center justify-between mb-2">
            <div class="text-[12px] font-extrabold text-gray-700">
              Favourite ({{ selectedProducts.length }})
            </div>

            <button
              v-if="selected.length"
              class="text-[12px] font-bold text-blue-700 active:scale-[0.99]"
              @click.stop="clearSelected"
            >
              Clear
            </button>
          </div>

          <div
            v-if="selectedProducts.length === 0"
            class="text-xs text-gray-500 border rounded-xl px-3 py-3 bg-white"
          >
            Belum ada favourite. Checklist produk di bawah untuk menambahkan.
          </div>

          <div v-else class="space-y-2">
            <div
              v-for="(p, idx) in selectedProducts"
              :key="p.id"
              class="flex items-center gap-3 rounded-xl border px-3 py-2 bg-white"
            >
              <!-- CHECKED -->
              <input
                type="checkbox"
                class="h-5 w-5"
                checked
                @change="toggle(p.id)"
              />

              <!-- INFO -->
              <div class="min-w-0 flex-1">
                <div class="truncate font-bold text-sm">{{ p.name }}</div>
                <div class="text-xs text-gray-500 truncate">{{ formatPrice(p.price) }}</div>
              </div>

              <!-- ORDER CONTROLS -->
              <div class="flex items-center gap-2">
                <button
                  class="h-10 w-10 rounded-xl border text-lg active:scale-[0.98]"
                  :disabled="idx === 0"
                  @click.stop="moveUp(p.id)"
                  title="Naik"
                >
                  ▲
                </button>

                <button
                  class="h-10 w-10 rounded-xl border text-lg active:scale-[0.98]"
                  :disabled="idx === selectedProducts.length - 1"
                  @click.stop="moveDown(p.id)"
                  title="Turun"
                >
                  ▼
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- AVAILABLE -->
        <div class="px-3 pt-4 pb-3">
          <div class="text-[12px] font-extrabold text-gray-700 mb-2">
            Available Products ({{ availableProducts.length }})
          </div>

          <div class="space-y-2">
            <div
              v-for="p in availableProducts"
              :key="p.id"
              class="flex items-center gap-3 rounded-xl border px-3 py-2 bg-white"
            >
              <!-- UNCHECKED -->
              <input
                type="checkbox"
                class="h-5 w-5"
                :checked="false"
                @change="toggle(p.id)"
              />

              <!-- INFO -->
              <div class="min-w-0 flex-1">
                <div class="truncate font-bold text-sm">{{ p.name }}</div>
                <div class="text-xs text-gray-500 truncate">{{ formatPrice(p.price) }}</div>
              </div>

              <!-- small hint -->
              <div class="text-[11px] font-bold text-gray-400">
                +
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- FOOTER -->
      <div class="border-t bg-white px-4 py-3 flex items-center gap-2">
        <button
          class="h-11 flex-1 rounded-xl border font-extrabold text-gray-700 active:scale-[0.98]"
          @click.stop="onReset"
        >
          Reset
        </button>

        <button
          class="h-11 flex-1 rounded-xl font-extrabold text-white bg-[#1f3b8a] active:scale-[0.98]"
          @click.stop="onSave"
        >
          Simpan
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useCartStore } from '@/stores/cartStore'

const cart = useCartStore()

// ordered list of selected product IDs (STRING)
const selected = ref([])

// init ketika modal dibuka
watch(
  () => cart.ui?.sort?.open,
  (open) => {
    if (open) selected.value = (cart.favouriteProductIds || []).map(String)
  }
)

const selectedSet = computed(() => new Set(selected.value))

// map products by id untuk resolve cepat
const productById = computed(() => {
  const m = new Map()
  for (const p of cart.products || []) m.set(String(p.id), p)
  return m
})

// === Selected products (di-render sesuai urutan selected[])
const selectedProducts = computed(() => {
  const out = []
  const map = productById.value
  for (const id of selected.value) {
    const p = map.get(String(id))
    if (p) out.push(p)
  }
  return out
})

// === Available = semua produk aktif yang belum selected
const availableProducts = computed(() => {
  const list = (cart.products || []).filter((p) => p && p.is_active !== false)
  return list.filter((p) => !selectedSet.value.has(String(p.id)))
})

function toggle(id) {
  const sid = String(id)
  const i = selected.value.indexOf(sid)
  if (i >= 0) selected.value.splice(i, 1)
  else selected.value.push(sid) // otomatis masuk ke atas (Selected section)
}

function moveUp(id) {
  const sid = String(id)
  const i = selected.value.indexOf(sid)
  if (i <= 0) return
  ;[selected.value[i - 1], selected.value[i]] = [selected.value[i], selected.value[i - 1]]
}

function moveDown(id) {
  const sid = String(id)
  const i = selected.value.indexOf(sid)
  if (i < 0 || i >= selected.value.length - 1) return
  ;[selected.value[i + 1], selected.value[i]] = [selected.value[i], selected.value[i + 1]]
}

function clearSelected() {
  selected.value = []
}

function onSave() {
  cart.saveFavourites(selected.value)
}

function onReset() {
  cart.resetFavouritesToShowNothing()
}

function formatPrice(v) {
  if (v == null) return ''
  try {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(v)
  } catch {
    return `Rp ${v}`
  }
}
</script>
