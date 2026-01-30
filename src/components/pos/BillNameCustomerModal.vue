<template>
  <div v-if="cart.ui.billName?.open" class="fixed inset-0 z-50">
    <div class="absolute inset-0 bg-black/40" @click="close"></div>

    <div class="absolute inset-x-0 bottom-0 md:inset-0 md:flex md:items-center md:justify-center">
      <div
        class="bg-white w-full md:w-[960px] rounded-t-2xl md:rounded-2xl shadow-2xl border border-gray-200
               max-h-[calc(100vh-64px-env(safe-area-inset-bottom))] md:max-h-[calc(100vh-48px)]
               flex flex-col overflow-hidden"
      >
        <!-- Header -->
        <div class="px-4 py-3 border-b bg-gray-50 flex items-center justify-between">
          <button
            class="h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm font-bold text-gray-700
                   hover:bg-gray-50 active:scale-[0.99]"
            @click="close"
          >
            Close
          </button>

          <div class="text-center">
            <div class="font-extrabold text-base tracking-tight">Bill Name / Customer</div>
            <div class="text-xs text-gray-500">{{ modeLabel }}</div>
          </div>

          <div class="w-[84px]"></div>
        </div>

        <!-- Error banner -->
        <div v-if="cart.ui.billName?.error" class="px-4 pt-4">
          <div class="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 whitespace-pre-line">
            {{ cart.ui.billName.error }}
          </div>
        </div>

        <!-- Body -->
        <div class="flex-1 min-h-0 overflow-auto p-4 bg-gray-50 grid grid-cols-1 md:grid-cols-2 gap-4">
          <!-- LEFT -->
          <div class="space-y-4">
            <!-- Mode buttons (segmented Moka) -->
            <div class="rounded-xl border border-gray-200 bg-white p-2">
              <div class="grid grid-cols-3 gap-2">
                <button
                  class="min-h-[44px] h-11 rounded-xl border font-extrabold active:scale-[0.99] transition-colors"
                  :class="mode === 'BILL_NAME' ? activeTab : idleTab"
                  @click="setMode('BILL_NAME')"
                >
                  Bill Name
                </button>
                <button
                  class="min-h-[44px] h-11 rounded-xl border font-extrabold active:scale-[0.99] transition-colors"
                  :class="mode === 'SEARCH' ? activeTab : idleTab"
                  @click="setMode('SEARCH')"
                >
                  Cari
                </button>
                <button
                  class="min-h-[44px] h-11 rounded-xl border font-extrabold active:scale-[0.99] transition-colors"
                  :class="mode === 'CREATE' ? activeTab : idleTab"
                  @click="setMode('CREATE')"
                >
                  Tambah
                </button>
              </div>
            </div>

            <!-- BILL NAME -->
            <div v-if="mode === 'BILL_NAME'" class="rounded-xl border border-gray-200 bg-white p-3 space-y-2">
              <label class="text-sm font-extrabold text-gray-900">Bill Name</label>
              <input
                ref="billInput"
                v-model="billName"
                class="min-h-[44px] h-12 w-full rounded-lg border border-gray-200 px-3 text-lg font-extrabold
                       focus:outline-none focus:ring-2 focus:ring-blue-200"
                placeholder="Masukkan nama bill"
              />
              <div class="text-xs text-gray-500">
                Tips: gunakan keyboard panel di kanan (touch friendly).
              </div>
            </div>

            <!-- SEARCH -->
            <div v-if="mode === 'SEARCH'" class="rounded-xl border border-gray-200 bg-white p-3 space-y-2">
              <label class="text-sm font-extrabold text-gray-900">Phone Number</label>
              <input
                ref="phoneInput"
                v-model="phone"
                inputmode="numeric"
                class="min-h-[44px] h-12 w-full rounded-lg border border-gray-200 px-3 text-lg font-extrabold
                       focus:outline-none focus:ring-2 focus:ring-blue-200"
                placeholder="08xxxxxxxx"
              />

              <button
                class="w-full min-h-[44px] h-12 rounded-xl bg-blue-600 text-white font-extrabold
                       hover:bg-blue-700 active:scale-[0.99]"
                @click="searchCustomer"
              >
                Cari
              </button>

              <button
                class="w-full min-h-[44px] h-12 rounded-xl border border-gray-200 bg-white font-extrabold
                       text-gray-700 hover:bg-gray-50 active:scale-[0.99]"
                @click="openList"
              >
                List Customer
              </button>

              <div v-if="searched && !customerFound" class="text-sm text-gray-500">
                Customer tidak ditemukan.
                <button class="underline font-bold ml-1 text-blue-700" @click="setMode('CREATE')">
                  Tambah Customer
                </button>
              </div>

              <div v-if="customerFound" class="rounded-xl border border-blue-200 bg-blue-50 p-3">
                <div class="font-extrabold text-gray-900">{{ customerFound.name }}</div>
                <div class="text-sm text-gray-600">{{ customerFound.phone }}</div>

                <button
                  class="mt-2 w-full min-h-[44px] h-11 rounded-lg bg-blue-600 text-white font-extrabold
                         hover:bg-blue-700 active:scale-[0.99]"
                  @click="useCustomer"
                >
                  Gunakan Customer
                </button>
              </div>
            </div>

            <!-- CREATE -->
            <div v-if="mode === 'CREATE'" class="space-y-3">
              <div v-if="existingCustomer" class="rounded-xl border border-amber-200 bg-amber-50 p-3">
                <div class="font-extrabold text-gray-900">Customer sudah terdaftar</div>
                <div class="mt-1 text-sm text-gray-700">
                  <div class="font-bold">{{ existingCustomer.name }}</div>
                  <div class="text-gray-600">{{ existingCustomer.phone }}</div>
                </div>

                <button
                  class="mt-3 w-full min-h-[44px] h-11 rounded-lg bg-blue-600 text-white font-extrabold
                         hover:bg-blue-700 active:scale-[0.99]"
                  @click="useExistingCustomer"
                >
                  Pakai customer ini
                </button>

                <div class="mt-2 text-xs text-gray-600">
                  Simpan customer baru dinonaktifkan karena nomor HP sudah ada.
                </div>
              </div>

              <div class="rounded-xl border border-gray-200 bg-white p-2">
                <div class="grid grid-cols-2 gap-2">
                  <button
                    class="min-h-[44px] h-11 rounded-xl border font-extrabold active:scale-[0.99] transition-colors"
                    :class="createTab === 'PHONE' ? activeTab : idleTab"
                    @click="createTab = 'PHONE'; clearError()"
                  >
                    Input Phone
                  </button>
                  <button
                    class="min-h-[44px] h-11 rounded-xl border font-extrabold active:scale-[0.99] transition-colors"
                    :class="createTab === 'NAME' ? activeTab : idleTab"
                    @click="createTab = 'NAME'; clearError()"
                  >
                    Input Name
                  </button>
                </div>
              </div>

              <div class="rounded-xl border border-gray-200 bg-white p-3 space-y-2">
                <label class="text-sm font-extrabold text-gray-900">Phone</label>
                <input
                  v-model="phone"
                  inputmode="numeric"
                  class="min-h-[44px] h-12 w-full rounded-lg border border-gray-200 px-3 text-lg font-extrabold
                         focus:outline-none focus:ring-2 focus:ring-blue-200"
                  placeholder="08xxxxxxxx"
                />

                <label class="text-sm font-extrabold text-gray-900 mt-2">Name</label>
                <input
                  v-model="customerName"
                  class="min-h-[44px] h-12 w-full rounded-lg border border-gray-200 px-3 text-lg font-extrabold
                         focus:outline-none focus:ring-2 focus:ring-blue-200"
                  placeholder="Nama customer"
                />

                <button
                  class="w-full min-h-[44px] h-12 rounded-xl text-white font-extrabold active:scale-[0.99] transition-colors"
                  :class="existingCustomer ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'"
                  :disabled="!!existingCustomer"
                  @click="createCustomer"
                >
                  Simpan Customer
                </button>

                <div class="text-xs text-gray-500">
                  Numpad (phone) dan keyboard (name) tersedia di panel kanan.
                </div>
              </div>
            </div>
          </div>

          <!-- RIGHT -->
          <div class="rounded-xl border border-gray-200 bg-white p-3 space-y-3">
            <div class="text-sm font-extrabold text-gray-900">
              {{ rightPanel === 'KEYBOARD' ? 'Keyboard' : 'Numpad' }}
            </div>

            <div v-if="rightPanel === 'KEYBOARD'" class="space-y-2">
              <div class="grid grid-cols-10 gap-2">
                <button
                  v-for="k in row1"
                  :key="'r1-'+k"
                  class="min-h-[44px] h-10 rounded-lg border border-gray-200 font-extrabold
                         hover:bg-blue-50 hover:border-blue-300 active:scale-[0.98] transition-colors"
                  @click="typeChar(k)"
                >
                  {{ k }}
                </button>
              </div>
              <div class="grid grid-cols-9 gap-2">
                <button
                  v-for="k in row2"
                  :key="'r2-'+k"
                  class="min-h-[44px] h-10 rounded-lg border border-gray-200 font-extrabold
                         hover:bg-blue-50 hover:border-blue-300 active:scale-[0.98] transition-colors"
                  @click="typeChar(k)"
                >
                  {{ k }}
                </button>
              </div>
              <div class="grid grid-cols-9 gap-2">
                <button
                  v-for="k in row3"
                  :key="'r3-'+k"
                  class="min-h-[44px] h-10 rounded-lg border border-gray-200 font-extrabold
                         hover:bg-blue-50 hover:border-blue-300 active:scale-[0.98] transition-colors"
                  @click="typeChar(k)"
                >
                  {{ k }}
                </button>
              </div>

              <div class="grid grid-cols-3 gap-2">
                <button class="min-h-[44px] h-11 rounded-lg border border-gray-200 font-extrabold hover:bg-gray-50 active:scale-[0.98]" @click="typeChar(' ')">
                  Space
                </button>
                <button class="min-h-[44px] h-11 rounded-lg border border-gray-200 font-extrabold hover:bg-gray-50 active:scale-[0.98]" @click="backspace">
                  ⌫
                </button>
                <button class="min-h-[44px] h-11 rounded-lg border border-gray-200 font-extrabold hover:bg-gray-50 active:scale-[0.98]" @click="clearField">
                  Clear
                </button>
              </div>
            </div>

            <div v-else class="space-y-2">
              <div class="grid grid-cols-3 gap-2">
                <button
                  v-for="n in numpad"
                  :key="n"
                  class="min-h-[56px] h-14 rounded-lg border border-gray-200 text-xl font-extrabold
                         hover:bg-blue-50 hover:border-blue-300 active:scale-[0.98] transition-colors"
                  @click="typeChar(n)"
                >
                  {{ n }}
                </button>

                <button class="col-span-2 min-h-[56px] h-14 rounded-lg border border-gray-200 font-extrabold hover:bg-gray-50 active:scale-[0.98]" @click="backspace">
                  ⌫
                </button>
                <button class="min-h-[56px] h-14 rounded-lg border border-gray-200 font-extrabold hover:bg-gray-50 active:scale-[0.98]" @click="clearField">
                  Clear
                </button>
              </div>
            </div>

            <div v-if="mode === 'CREATE'" class="text-xs text-gray-500">
              Panel kanan mengikuti tab: <span class="font-semibold">{{ createTab }}</span>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="p-4 border-t bg-white flex gap-2">
          <button class="flex-1 min-h-[44px] h-12 rounded-xl border border-gray-200 bg-white font-extrabold hover:bg-gray-50 active:scale-[0.99]" @click="close">
            Cancel
          </button>
          <button class="flex-1 min-h-[44px] h-12 rounded-xl bg-blue-600 text-white font-extrabold hover:bg-blue-700 active:scale-[0.99]" @click="confirm">
            OK
          </button>
        </div>
      </div>
    </div>
  
    <!-- Customer List Overlay -->
    <div v-if="showList" class="absolute inset-0 z-10">
      <div class="absolute inset-0 bg-black/40" @click="closeList"></div>
      <div class="absolute inset-x-0 bottom-0 md:inset-0 md:flex md:items-center md:justify-center">
        <div class="bg-white w-full md:w-[720px] rounded-t-2xl md:rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col
                    max-h-[calc(100vh-64px-env(safe-area-inset-bottom))] md:max-h-[calc(100vh-48px)]">
          <div class="px-4 py-3 border-b bg-gray-50 flex items-center justify-between">
            <div class="font-extrabold">Customer List</div>
            <button class="h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm font-bold" @click="closeList">Close</button>
          </div>

          <div class="p-4 border-b">
            <div class="flex gap-2">
              <input
                v-model="listQ"
                class="flex-1 min-h-[44px] h-11 rounded-xl border border-gray-200 px-3 text-sm font-semibold
                       focus:outline-none focus:ring-2 focus:ring-blue-200"
                placeholder="Cari nama / nomor HP"
              />
              <button
                class="min-h-[44px] h-11 px-4 rounded-xl bg-blue-600 text-white font-extrabold hover:bg-blue-700 active:scale-[0.99]"
                @click="loadList"
              >
                Search
              </button>
            </div>
            <div class="mt-2 text-xs text-gray-500">Tap card untuk memilih customer.</div>
          </div>

          <div class="flex-1 min-h-0 overflow-auto p-4 bg-gray-50">
            <div v-if="listLoading" class="text-sm text-gray-500">Loading...</div>
            <div v-else-if="!listItems.length" class="text-sm text-gray-500">Tidak ada customer.</div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              <button
                v-for="c in listItems"
                :key="c.id"
                type="button"
                class="text-left rounded-2xl border border-gray-200 bg-white p-4 hover:bg-blue-50 hover:border-blue-200 active:scale-[0.99] transition"
                @click="selectFromList(c)"
              >
                <div class="font-extrabold text-gray-900">{{ c.name }}</div>
                <div class="text-sm text-gray-600">{{ c.phone }}</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
</div>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { useCartStore } from '@/stores/cartStore'
import { api, extractApiError } from '@/lib/api'

const cart = useCartStore()

const existingCustomer = computed(() => cart.ui.billName?.existingCustomer || null)

/* Moka tab style */
const activeTab = 'bg-blue-600 text-white border-blue-600 shadow-sm'
const idleTab = 'bg-white border-gray-200 text-gray-800 hover:bg-blue-50 hover:border-blue-300'

const mode = ref('BILL_NAME')
const createTab = ref('PHONE')

const billName = ref('')
const phone = ref('')
const customerName = ref('')

const searched = ref(false)
const customerFound = ref(null)

// Customer list overlay
const showList = ref(false)
const listLoading = ref(false)
const listQuery = ref('')
const listItems = ref([])

const billInput = ref(null)
const phoneInput = ref(null)

const numpad = ['1','2','3','4','5','6','7','8','9','0']
const row1 = ['Q','W','E','R','T','Y','U','I','O','P']
const row2 = ['A','S','D','F','G','H','J','K','L']
const row3 = ['Z','X','C','V','B','N','M']

const modeLabel = computed(() => {
  if (mode.value === 'BILL_NAME') return 'Input nama bill (wajib)'
  if (mode.value === 'SEARCH') return 'Cari customer via nomor HP'
  return 'Tambah customer baru (phone + name)'
})

// Auto member discount: when typing bill name, try to match customer and apply CUSTOMER discount.
let autoMemberTimer = null
watch(
  () => billName.value,
  (val) => {
    if (mode.value !== 'BILL_NAME') return
    if (autoMemberTimer) clearTimeout(autoMemberTimer)
    autoMemberTimer = setTimeout(() => {
      cart.tryAutoMemberByBillName?.(val)
    }, 500)
  }
)

const rightPanel = computed(() => {
  if (mode.value === 'BILL_NAME') return 'KEYBOARD'
  if (mode.value === 'SEARCH') return 'NUMPAD'
  return createTab.value === 'NAME' ? 'KEYBOARD' : 'NUMPAD'
})

watch(
  () => cart.ui.billName?.open,
  async (open) => {
    if (!open) return

    mode.value = cart.ui.billName?.mode || 'BILL_NAME'
    createTab.value = 'PHONE'

    billName.value = cart.bill_name || ''
    phone.value = ''
    customerName.value = ''
    searched.value = false
    customerFound.value = null
    clearError()

    await nextTick()
    focusField()
  }
)

// ✅ penting: kalau user ganti phone, reset existingCustomer & error biar tombol "Simpan" gak nyangkut disable
watch(phone, () => {
  if (cart.ui?.billName) {
    cart.ui.billName.existingCustomer = null
    cart.ui.billName.error = null
  }
})

function clearError() {
  if (cart.ui?.billName) {
    cart.ui.billName.error = null
    cart.ui.billName.existingCustomer = null
  }
}

function focusField() {
  if (mode.value === 'BILL_NAME') {
    billInput.value?.focus()
    return
  }

  // SEARCH / CREATE (tab PHONE) fokus phone
  phoneInput.value?.focus()
}

function setMode(m) {
  mode.value = m
  if (m === 'CREATE') createTab.value = 'PHONE'
  searched.value = false
  customerFound.value = null
  clearError()
  nextTick(() => focusField())
}

// ✅ FIX: keyboard hanya ke billName / customerName, numpad selalu ke phone
function typeChar(ch) {
  clearError()

  if (rightPanel.value === 'KEYBOARD') {
    if (mode.value === 'BILL_NAME') {
      billName.value += String(ch)
    } else {
      // CREATE NAME memakai keyboard
      customerName.value += String(ch)
    }
    return
  }

  // NUMPAD => phone
  phone.value += String(ch).replace(/\D+/g, '')
}

function backspace() {
  clearError()

  if (rightPanel.value === 'KEYBOARD') {
    if (mode.value === 'BILL_NAME') {
      billName.value = billName.value.slice(0, -1)
    } else {
      customerName.value = customerName.value.slice(0, -1)
    }
    return
  }

  phone.value = phone.value.slice(0, -1)
}

function clearField() {
  clearError()

  if (rightPanel.value === 'KEYBOARD') {
    if (mode.value === 'BILL_NAME') billName.value = ''
    else customerName.value = ''
    return
  }

  phone.value = ''
}

function openList() {
  showList.value = true
  listQuery.value = ''
  listItems.value = []
  loadList()
}

function closeList() {
  showList.value = false
}

async function loadList() {
  if (listLoading.value) return
  listLoading.value = true
  try {
    const res = await api.get('/customers', {
      params: {
        q: String(listQuery.value || '').trim() || undefined,
        per_page: 50,
        ...cart._outletFallbackParam?.(),
      },
    })
    const data = res?.data?.data || res?.data || {}
    listItems.value = Array.isArray(data.items) ? data.items : []
  } catch (err) {
    const e = extractApiError(err)
    if (cart.ui?.billName) cart.ui.billName.error = e.message || 'Gagal load customer list.'
  } finally {
    listLoading.value = false
  }
}

function selectFromList(c) {
  if (!c) return
  // set customer + bill name = customer name (fallback phone)
  cart.customer = { id: c.id, name: c.name || '', phone: c.phone || '', outlet_id: c.outlet_id || null }
  cart.bill_name = String(c.name || c.phone || '').trim() || cart.bill_name
  closeList()
  // close modal
  close()
}

async function searchCustomer() {
  clearError()
  searched.value = true
  customerFound.value = null

  const outletId = cart.outlet?.id
  if (!outletId) {
    cart.ui.billName.error = 'Outlet belum terbaca. Coba refresh POS.'
    return
  }

  const ph = String(phone.value || '').replace(/\D+/g, '')
  if (!ph) {
    cart.ui.billName.error = 'Nomor HP wajib diisi.'
    return
  }

  const found = await cart.searchCustomerByPhone(outletId, ph)
  customerFound.value = found || null
}

function useCustomer() {
  if (!customerFound.value) return
  cart.setCustomer(customerFound.value)
  close()
}

function useExistingCustomer() {
  if (!existingCustomer.value) return
  cart.setCustomer(existingCustomer.value)
  close()
}

async function createCustomer() {
  clearError()

  const outletId = cart.outlet?.id
  if (!outletId) {
    cart.ui.billName.error = 'Outlet belum terbaca. Coba refresh POS.'
    return
  }

  const ph = String(phone.value || '').replace(/\D+/g, '')
  if (!ph || ph.length < 8) {
    cart.ui.billName.error = 'Nomor HP minimal 8 digit.'
    return
  }

  const nm = String(customerName.value || '').trim()
  if (!nm) {
    cart.ui.billName.error = 'Nama customer wajib diisi.'
    return
  }

  if (existingCustomer.value) {
    cart.ui.billName.error = 'Nomor HP sudah terdaftar. Silakan pakai customer yang ada.'
    return
  }

  const cust = await cart.createCustomer(outletId, {
    phone: ph,
    name: nm,
  })

  if (cust) {
    cart.setCustomer(cust)
    close()
  }
}

function confirm() {
  clearError()

  if (mode.value === 'BILL_NAME') {
    const nm = String(billName.value || '').trim()
    if (nm) cart.setBillName(nm)
    close()
    return
  }

  // kalau bill name sudah ada, cukup close
  if (String(cart.bill_name || '').trim()) {
    close()
    return
  }

  // fallback: pakai customerName jadi bill name
  const maybe = String(customerName.value || '').trim()
  if (maybe) cart.setBillName(maybe)
  close()
}

function close() {
  cart.closeBillName()
}
</script>

