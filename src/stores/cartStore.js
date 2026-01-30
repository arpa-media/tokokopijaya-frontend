import { defineStore } from 'pinia'
import { api, extractApiError } from '@/lib/api'
import { useAuthStore } from '@/stores/auth'
import { useOutletScopeStore } from '@/stores/outletScope'

export function formatRp(n) {
  const x = Number(n || 0)
  return x.toLocaleString('id-ID')
}

function makeKey(productId, variantId, channel) {
  return `${String(channel || 'DINE_IN')}::${productId}::${variantId || 'BASE'}`
}

function pickCustomerFromUnknownShape(payload) {
  // Accept {id,name,phone,outlet_id} or {data:{...}} etc
  const c =
    payload?.data?.data ||
    payload?.data ||
    payload?.customer ||
    payload

  if (!c || typeof c !== 'object') return null
  if (!c.id) return null
  return {
    id: c.id,
    name: c.name ?? '',
    phone: c.phone ?? '',
    outlet_id: c.outlet_id ?? null,
  }
}

function pickItemsArrayFromUnknownShape(payload) {
  // Backend ApiResponse usually: { success, message, data }
  // data may be { items: [], pagination } or array directly
  const data = payload?.data?.data ?? payload?.data ?? payload
  if (!data) return []

  const maybeItems =
    data?.items ??
    data?.data?.items ??
    data?.customers ??
    data

  return Array.isArray(maybeItems) ? maybeItems : []
}

function formatValidationErrors(details) {
  // Accept Laravel-ish details:
  // details could be { field: ['msg1','msg2'], ... } or array
  if (!details) return ''
  if (Array.isArray(details)) return details.join('\n')

  if (typeof details === 'object') {
    const lines = []
    Object.entries(details).forEach(([field, msgs]) => {
      if (Array.isArray(msgs)) {
        const short = msgs.filter(Boolean).slice(0, 2).join(', ')
        lines.push(`${field}: ${short}`)
      } else if (typeof msgs === 'string') {
        lines.push(`${field}: ${msgs}`)
      }
    })
    return lines.join('\n')
  }
  return ''
}

function withRequestId(msg, rid) {
  if (!rid) return msg
  return `${msg}\nRequest ID: ${rid}`
}

export const useCartStore = defineStore('cart', {
  state: () => ({
    outlet: null,
    cashierName: null,

    // sale meta
    bill_name: '',
    customer: null,
    channel: 'DINE_IN',

    // master data
    searchQuery: '',
    categories: [],
    products: [],
    activeCategoryId: null,
    paymentMethods: [],

    // === NEW: Favourite + Sort UI ===
    isFavouriteActive: false,
favouriteProductIds: [], // ordered product ids

    // cart lines
    items: [],

    // Patch-8: Saved bills (unpaid carts)
    // Stored locally (localStorage) per outlet, so it works offline in Phase-1.
    currentBillId: null,
    savedBills: [],

    // cart-level adjustments
    // - manual discount (single)
    discount: { type: 'NONE', value: 0, reason: null },
    // - discount packages (can be multiple)
    appliedDiscountPackages: [],
    discountPackages: [],
    // Default tax is global and auto-applied (no dropdown in POS)
    tax: { id: null, name: 'Tax', percent: 0 },
    tax_percent: 0, // kept for legacy calculations (synced with tax.percent)

    ui: {
      variant: { open: false, loading: false, product: null, variants: [] },
      discount: { open: false },
      billName: { open: false, mode: 'BILL_NAME', error: null, existingCustomer: null },
      payment: { open: false, method: null, error: null },
      receipt: { open: false },
      bills: { open: false },
      search: { open: false, error: null },
      sort: { open: false },
      cartItem: { open: false, key: null, error: null },
    },

    lastReceipt: null,

    loading: {
      categories: false,
      products: false,
      discounts: false,
      paymentMethods: false,
      checkout: false,
    },
  }),

  getters: {
    subtotal(state) {
      return state.items.reduce((sum, it) => sum + (it.line_total || 0), 0)
    },
    discount_amount(state) {
      const sub = this.subtotal

      // 1) If there are applied discount packages, sum them (cap at subtotal)
      const applied = Array.isArray(state.appliedDiscountPackages) ? state.appliedDiscountPackages : []
      if (applied.length > 0) {
        let total = 0
        for (const pkg of applied) {
          if (!pkg) continue
          const applies = String(pkg.applies_to || '').toUpperCase()
          const t = String(pkg.discount_type || '').toUpperCase()
          const v = Number(pkg.discount_value || 0)

          let base = sub
          if (applies === 'PRODUCT') {
            const ids = Array.isArray(pkg.product_ids) ? pkg.product_ids.map(String) : []
            base = (state.items || []).reduce((sum, it) => {
              return sum + (ids.includes(String(it.product_id)) ? Number(it.line_total || 0) : 0)
            }, 0)
          } else if (applies === 'CUSTOMER') {
            // CUSTOMER => subtotal semua cart, tapi hanya jika customer match dengan attach list
            // Rule: kalau customer belum dipilih / tidak ada di customer_ids => discount = 0
            const customerId = String(state.customer?.id || '')
            const ids = Array.isArray(pkg.customer_ids) ? pkg.customer_ids.map(String) : []
            base = customerId && ids.includes(customerId) ? sub : 0
          } else {
            base = sub
          }

          let amt = 0
          if (t === 'PERCENT') {
            const pct = Math.max(0, Math.min(100, v))
            amt = Math.floor((base * pct) / 100)
          } else if (t === 'FIXED') {
            amt = Math.max(0, Math.min(base, v))
          }

          total += Math.max(0, amt)
        }
        return Math.max(0, Math.min(sub, total))
      }

      // 2) Manual discount (single)
      const t = state.discount?.type || 'NONE'
      const v = Number(state.discount?.value || 0)
      if (t === 'NONE') return 0
      if (t === 'PERCENT') {
        const pct = Math.max(0, Math.min(100, v))
        return Math.floor((sub * pct) / 100)
      }
      return Math.max(0, Math.min(sub, v))
    },
    tax_amount(state) {
      const taxable = Math.max(0, this.subtotal - this.discount_amount)
      const pct = Math.max(0, Number(state.tax_percent || state.tax?.percent || 0))
      return Math.floor((taxable * pct) / 100)
    },
    tax_label(state) {
      const name = String(state.tax?.name || '').trim() || 'Tax'
      const pct = Math.max(0, Number(state.tax_percent || state.tax?.percent || 0))
      // If no active default tax, backend returns null and we show 'No Tax'
      if (!pct) return name || 'Tax'
      return `${name} (${pct}%)`
    },
    total() {
      return Math.max(0, this.subtotal - this.discount_amount + this.tax_amount)
    },

productsFilteredByCategory(state) {
  let list = Array.isArray(state.products) ? state.products : []

  // only show active products
  list = list.filter((p) => {
    if (!p) return false
    if (p.is_active === false) return false
    return true
  })

  // filter by searchQuery (tetap jalan di semua mode)
  const q = String(state.searchQuery || '').trim().toLowerCase()
  if (q) {
    list = list.filter((p) => {
      const name = String(p.name || '').toLowerCase()
      const sku = String(p.sku || '').toLowerCase()
      const barcode = String(p.barcode || '').toLowerCase()
      return name.includes(q) || sku.includes(q) || barcode.includes(q)
    })
  }

  // === Favourite mode: override output jadi ordered favourites ===
  if (state.isFavouriteActive) {
    const byId = new Map(list.map((p) => [String(p.id), p]))
    const ordered = []
    for (const id of state.favouriteProductIds || []) {
      const p = byId.get(String(id))
      if (p) ordered.push(p)
    }
    return ordered // urutan sesuai favouriteProductIds
  }

  // normal category filter (kalau bukan favourite)
  if (state.activeCategoryId) {
    list = list.filter((p) => String(p.category_id || '') === String(state.activeCategoryId || ''))
  }

  return list
},


  },

  actions: {
    // -------------------------
    // Bootstrap / master data
    // -------------------------
    async bootstrapPOS() {
      try {
        const res = await api.get('/outlet', { params: { ...this._outletFallbackParam() } })
        const outlet = res?.data?.data || res?.data
        this.outlet = outlet || null
      } catch (e) {
        console.warn('[POS] /outlet failed:', e?.response?.status, e?.response?.data || e)
        this.outlet = null
      }

      await Promise.allSettled([this.loadMasterData(), this.loadPaymentMethods(), this.loadDefaultTax()])

      // Patch-8: load saved bills from localStorage (per outlet)
      this.loadSavedBills()
    },

    async loadDefaultTax() {
      try {
        const res = await api.get('/taxes/default')
        const t = res?.data?.data || null
        if (!t) {
          this.tax = { id: null, name: 'Tax', percent: 0 }
          this.tax_percent = 0
          return
        }
        this.tax = { id: t.id || null, name: `Tax (${t.display_name || t.name || 'Tax'})`, percent: Number(t.percent || 0) }
        this.tax_percent = Number(this.tax.percent || 0)
      } catch (e) {
        // Soft-fail: tax=0
        this.tax = { id: null, name: 'Tax', percent: 0 }
        this.tax_percent = 0
      }
    },

    async loadMasterData() {
      await Promise.allSettled([this.loadCategories(), this.loadProducts(), this.loadDiscountPackages()])
    },

    setCashierName(name) {
  this.cashierName = String(name || '').trim() || null
},

    // -------------------------
    // Patch-8: Saved bills (localStorage)
    // -------------------------
    _billStorageKey() {
      const outletId = this.outlet?.id || 'GLOBAL'
      return `simple_pos_saved_bills_v1::${String(outletId)}`
    },

    loadSavedBills() {
      try {
        const raw = window.localStorage.getItem(this._billStorageKey())
        const parsed = raw ? JSON.parse(raw) : []
        this.savedBills = Array.isArray(parsed) ? parsed : []
      } catch {
        this.savedBills = []
      }
    },

    _persistSavedBills() {
      try {
        window.localStorage.setItem(this._billStorageKey(), JSON.stringify(this.savedBills || []))
      } catch {
        // ignore
      }
    },

    openBillsModal() {
      this.loadSavedBills()
      this.ui.bills.open = true
    },

    closeBillsModal() {
      this.ui.bills.open = false
    },

    saveBill() {
      if (!Array.isArray(this.items) || this.items.length === 0) return

      const now = new Date().toISOString()
      let id = this.currentBillId || `BILL-${Math.random().toString(16).slice(2)}-${Date.now()}`

      // If user changes bill_name (starting a new bill) while still having a currentBillId,
      // create a NEW bill instead of overwriting the last one.
      try {
        const existing = this.currentBillId ? this._getBillById(this.currentBillId) : null
        if (existing && String(existing.bill_name || '').trim() !== String(this.bill_name || '').trim()) {
          id = `BILL-${Math.random().toString(16).slice(2)}-${Date.now()}`
        }
      } catch {
        // ignore
      }

      // Rule: items already in bill are "locked" and cannot be deleted.
      // When saving, we lock all items and store locked_qty as minimum qty.
      const items = (this.items || []).map((it) => ({
        ...it,
        locked: true,
        locked_qty: Math.max(1, Number(it.locked_qty || it.qty || 1)),
      }))

      const payload = {
        id,
        created_at: (this.currentBillId && String(this.currentBillId) === String(id)) ? (this._getBillById(id)?.created_at || now) : now,
        updated_at: now,
        bill_name: this.bill_name || 'GUEST',
        customer: this.customer || null,
        channel: this.channel || 'DINE_IN',
        discount: this.discount || { type: 'NONE', value: 0, reason: null },
        appliedDiscountPackages: this.appliedDiscountPackages || [],
        tax: this.tax || { id: null, name: 'Tax', percent: 0 },
        tax_percent: Number(this.tax_percent || 0),
        items,
      }

      this.loadSavedBills()
      const idx = (this.savedBills || []).findIndex((b) => String(b?.id) === String(id))
      if (idx >= 0) this.savedBills.splice(idx, 1, payload)
      else this.savedBills.unshift(payload)

      this.currentBillId = id
      // apply locked items to current cart
      this.items = items

      this._persistSavedBills()
    },

    _getBillById(id) {
      return (this.savedBills || []).find((b) => String(b?.id) === String(id)) || null
    },

    openBill(billId) {
      this.loadSavedBills()
      const b = this._getBillById(billId)
      if (!b) return

      this.currentBillId = String(b.id)
      this.bill_name = b.bill_name || 'GUEST'
      this.customer = b.customer || null
      this.channel = b.channel || 'DINE_IN'
      this.discount = b.discount || { type: 'NONE', value: 0, reason: null }
      this.appliedDiscountPackages = Array.isArray(b.appliedDiscountPackages) ? b.appliedDiscountPackages : []
      this.tax = b.tax || { id: null, name: 'Tax', percent: 0 }
      this.tax_percent = Number(b.tax_percent || this.tax?.percent || 0)

      // restore items with locks
      this.items = (b.items || []).map((it) => ({
        ...it,
        locked: Boolean(it.locked),
        locked_qty: Math.max(1, Number(it.locked_qty || it.qty || 1)),
      }))

      this.ui.bills.open = false
    },

    removeSavedBill(billId) {
      this.loadSavedBills()
      this.savedBills = (this.savedBills || []).filter((b) => String(b?.id) !== String(billId))
      if (String(this.currentBillId || '') === String(billId)) {
        this.currentBillId = null
      }
      this._persistSavedBills()
    },

    clearDiscount() {
      this.discount = { type: 'NONE', value: 0, reason: null }
      this.appliedDiscountPackages = []
    },

    _buildListParams() {
      return { page: 1, per_page: 100, perPage: 100 }
    },

    _outletFallbackParam() {
      // Some environments may not propagate the custom header X-Outlet-Id.
      // For admin (outlet_id null), we also send outlet_id as a query param.
      // Cashier is locked by backend using user.outlet_id.
      const auth = useAuthStore()
      const outletScope = useOutletScopeStore()
      if (auth.user?.outlet_id) return {}
      if (outletScope.mode === 'ONE' && outletScope.outletId) {
        return { outlet_id: outletScope.outletId }
      }
      return {}
    },

    _getVariantPriceForChannel(variant, channel) {
      const prices = variant?.prices || []
      const row = prices.find((p) => p.channel === channel)
      return row ? Number(row.price || 0) : 0
    },

    async loadCategories() {
      this.loading.categories = true
      try {
        const res = await api.get('/categories', { params: this._buildListParams() })
        this.categories = res?.data?.data?.items || []
      } catch (e) {
        console.error('[POS] loadCategories ERROR:', e?.response?.data || e)
        this.categories = []
      } finally {
        this.loading.categories = false
      }
    },

    async loadDiscountPackages() {
      this.loading.discounts = true
      try {
        const res = await api.get('/pos/discounts', { params: { ...this._outletFallbackParam() } })
        const items = pickItemsArrayFromUnknownShape(res)
        // Keep only valid packages
        this.discountPackages = (items || [])
          .filter((d) => d && d.id && d.code)
          .map((d) => ({
            id: String(d.id),
            code: String(d.code),
            name: d.name || '',
            applies_to: String(d.applies_to || '').toUpperCase(),
            discount_type: String(d.discount_type || '').toUpperCase(),
            discount_value: Number(d.discount_value || 0),
            product_ids: Array.isArray(d.product_ids) ? d.product_ids.map(String) : [],
            customer_ids: Array.isArray(d.customer_ids) ? d.customer_ids.map(String) : [],
          }))
      } catch (e) {
        console.error('[POS] loadDiscountPackages ERROR:', e?.response?.data || e)
        this.discountPackages = []
      } finally {
        this.loading.discounts = false
      }
    },

    // -------------------------
// Favourite / Sort
// -------------------------
openSort() {
  if (!this.ui.sort) this.ui.sort = { open: false }
  this.ui.sort.open = true
},

closeSort() {
  if (this.ui?.sort) this.ui.sort.open = false
},

setFavouriteActive(v) {
  this.isFavouriteActive = !!v
  if (this.isFavouriteActive) {
    // favourite tidak pakai category filter
    this.activeCategoryId = null
  }
},

saveFavourites(orderedIds) {
  this.favouriteProductIds = Array.isArray(orderedIds) ? [...orderedIds] : []
  this.setFavouriteActive(true) // setelah simpan langsung aktif favourite
  this.closeSort()
},

resetFavouritesToShowNothing() {
  // requirement kamu: reset -> tidak ada product tampil
  this.favouriteProductIds = []
  this.searchQuery = ''
  this.activeCategoryId = null
  this.isFavouriteActive = true // aktif tapi kosong => grid kosong
  this.closeSort()
},


    openSearch() {
  if (!this.ui.search) this.ui.search = { open: false, error: null }
  this.ui.search.open = true
  this.ui.search.error = null
},

closeSearch() {
  if (this.ui?.search) this.ui.search.open = false
},

setSearchQuery(q) {
  this.searchQuery = String(q || '')
},

clearSearchQuery() {
  this.searchQuery = ''
},



    async loadProducts() {
      this.loading.products = true
      try {
        const params = { ...this._buildListParams(), ...this._outletFallbackParam(), with_variants: 1, for_pos: 1, channel: this.channel }
        const res = await api.get('/products', { params })
        const items = res?.data?.data?.items || []
        this.products = Array.isArray(items) ? items : []
      } catch (e) {
        console.error('[POS] loadProducts ERROR:', e?.response?.data || e)
        this.products = []
      } finally {
        this.loading.products = false
      }
    },

    async loadPaymentMethods() {
      this.loading.paymentMethods = true
      try {
        const res = await api.get('/payment-methods', { params: { ...this._buildListParams(), ...this._outletFallbackParam(), for_pos: 1 } })
        const items = res?.data?.data?.items || []
        this.paymentMethods = Array.isArray(items) ? items : []
      } catch (e) {
        console.error('[POS] loadPaymentMethods ERROR:', e?.response?.data || e)
        this.paymentMethods = []
      } finally {
        this.loading.paymentMethods = false
      }
    },

    // -------------------------
    // Sale meta
    // -------------------------
    setBillName(name) {
      this.bill_name = String(name || '').trim()
    },

    setCustomer(customer) {
      this.customer = customer || null
      if (this.customer?.name) {
        this.bill_name = String(this.customer.name).trim()
      }
    },

    clearCustomer() {
      this.customer = null
    },

    // Auto member: if cashier types a bill name that matches a customer,
    // we attach the customer and auto-apply the first CUSTOMER discount package.
    async tryAutoMemberByBillName(name) {
      const q = String(name || '').trim()
      if (q.length < 3) return

      // do not override if cashier already selected customer or already has discounts selected
      if (this.customer?.id) return
      const applied = Array.isArray(this.appliedDiscountPackages) ? this.appliedDiscountPackages : []
      if (applied.length > 0) return

      try {
        const res = await api.get('/customers/search', {
          params: { q, limit: 5, ...this._outletFallbackParam() },
        })
        const list = pickItemsArrayFromUnknownShape(res)
        if (!Array.isArray(list) || list.length === 0) return

        // Prefer exact match by name OR phone (case-insensitive)
        const qLower = q.toLowerCase()
        const exact = list.find((c) => {
          const name = String(c?.name || '').toLowerCase()
          const phone = String(c?.phone || '').replace(/\D+/g, '')
          const qPhone = q.replace(/\D+/g, '')
          return (name && name === qLower) || (qPhone && phone && phone === qPhone)
        })

        const picked = pickCustomerFromUnknownShape(exact || list[0])
        if (!picked) return

        this.setCustomer(picked)

        // Ensure discount packages are loaded
        if (!Array.isArray(this.discountPackages) || this.discountPackages.length === 0) {
          await this.loadDiscountPackages()
        }

        const pkgs = Array.isArray(this.discountPackages) ? this.discountPackages : []
        const memberPkg = pkgs.find((d) => {
          if (!d || String(d.applies_to || '').toUpperCase() !== 'CUSTOMER') return false
          const ids = Array.isArray(d.customer_ids) ? d.customer_ids.map(String) : []
          return ids.includes(String(picked.id))
        })

        if (memberPkg) {
          this.toggleDiscountPackage(memberPkg)
        }
      } catch (e) {
        // silent (avoid blocking cashier typing)
      }
    },

    openBillName(mode = 'BILL_NAME') {
      if (!this.ui.billName) this.ui.billName = { open: false, mode: 'BILL_NAME', error: null }
      this.ui.billName.open = true
      this.ui.billName.mode = mode
      this.ui.billName.existingCustomer = null
    },

    closeBillName() {
      if (this.ui?.billName) {
        this.ui.billName.open = false
        this.ui.billName.existingCustomer = null
      }
    },

    // -------------------------
    // Customer search/create (UPDATED)
    // -------------------------
    async searchCustomerByPhone(outletId, phone) {
      const oid = String(outletId || '')
      const digits = String(phone || '').replace(/\D+/g, '')

      if (!oid) {
        this.ui.billName.error = 'Outlet belum terdeteksi.'
        return null
      }
      if (digits.length < 8) {
        this.ui.billName.error = 'Nomor HP minimal 8 digit.'
        return null
      }

      try {
        const res = await api.get('/customers/search', {
          params: { outlet_id: oid, phone: digits },
        })

        // ApiResponse: { success, message, data }
        const list = pickItemsArrayFromUnknownShape(res)
        const first = list[0] || null

        // Normalize minimal shape
        const cust = pickCustomerFromUnknownShape(first)
        this.ui.billName.error = null
        return cust
      } catch (err) {
        const e = extractApiError(err)

        if (e.status === 403) {
          this.ui.billName.error = withRequestId(
            'Forbidden (permission customer.view)',
            e.requestId
          )
          return null
        }

        if (e.status === 422) {
          const details = formatValidationErrors(e.details)
          const msg = details ? `${e.message}\n${details}` : e.message
          this.ui.billName.error = withRequestId(msg, e.requestId)
          return null
        }

        this.ui.billName.error = withRequestId(e.message || 'Gagal cari customer.', e.requestId)
        return null
      }
    },

    async createCustomer(outletId, { name, phone }) {
      const oid = String(outletId || '')
      const nm = String(name || '').trim()
      const digits = String(phone || '').replace(/\D+/g, '')

      if (!oid) {
        this.ui.billName.error = 'Outlet belum terdeteksi.'
        return null
      }
      if (!nm) {
        this.ui.billName.error = 'Nama customer wajib diisi.'
        return null
      }
      if (digits.length < 8) {
        this.ui.billName.error = 'Nomor HP minimal 8 digit.'
        return null
      }

      try {
        const res = await api.post('/customers', { outlet_id: oid, name: nm, phone: digits })

        // ApiResponse: { success, message, data } -> data should be customer object
        const cust = pickCustomerFromUnknownShape(res)
        if (!cust) {
          this.ui.billName.error = 'Response customer tidak valid dari server.'
          return null
        }

        this.ui.billName.error = null
        return cust
      } catch (err) {
        const e = extractApiError(err)

if (e.status === 409 && String(e.code || '').toUpperCase() === 'PHONE_EXISTS') {
   const existing = e.data?.customer || null
   const cust = pickCustomerFromUnknownShape(existing)
   this.ui.billName.existingCustomer = cust || existing || null
   this.ui.billName.error = withRequestId(
     'Nomor HP sudah terdaftar. Silakan gunakan customer yang sudah ada.',
     e.requestId
   )
   return null
 }

        if (e.status === 403) {
          this.ui.billName.error = withRequestId(
            'Forbidden (permission customer.create)',
            e.requestId
          )
          return null
        }

        if (e.status === 422) {
          const details = formatValidationErrors(e.details)
          const msg = details ? `${e.message}\n${details}` : e.message
          this.ui.billName.error = withRequestId(msg, e.requestId)
          return null
        }

        this.ui.billName.error = withRequestId(
          e.message || `Gagal simpan customer (${e.status || 'ERR'})`,
          e.requestId
        )
        return null
      }
    },

    // -------------------------
    // Cart reset helpers
    // -------------------------
    clearCartItems() {
      this.items = []
      this.discount = { type: 'NONE', value: 0, reason: null }
      this.tax_percent = 0

      if (this.ui?.payment) {
        this.ui.payment.method = null
        this.ui.payment.error = null
        this.ui.payment.open = false
      }

      if (this.ui?.discount) this.ui.discount.open = false
      if (this.ui?.variant) {
        this.ui.variant.open = false
        this.ui.variant.loading = false
        this.ui.variant.product = null
        this.ui.variant.variants = []
      }
    },

    resetSaleMeta() {
      this.bill_name = ''
      this.customer = null
      if (this.ui?.billName) {
        this.ui.billName.error = null
        this.ui.billName.open = false
      }
    },

    resetForNewSale() {
      this.clearCartItems()
      this.resetSaleMeta()
      this.lastReceipt = null
      if (this.ui?.receipt) this.ui.receipt.open = false
    },

    clearCart() {
      this.resetForNewSale()
    },

    // -------------------------
    // Cart interactions
    // -------------------------
 setActiveCategory(categoryIdOrNull) {
  this.activeCategoryId = categoryIdOrNull
  // kalau user pilih category / all, keluar dari favourite mode
  this.isFavouriteActive = false
},

    setChannel(next) {
      if (next === this.channel) return
      // Patch-6: allow DINE_IN + TAKEAWAY in the same transaction.
      // Still keep DELIVERY isolated (cannot be mixed).
      const hasDelivery = (this.items || []).some((x) => String(x.channel || '').toUpperCase() === 'DELIVERY')
      const nextIsDelivery = String(next || '').toUpperCase() === 'DELIVERY'

      if ((hasDelivery && !nextIsDelivery) || (!hasDelivery && nextIsDelivery)) {
        if (this.items.length > 0 || this.bill_name || this.customer) this.resetForNewSale()
      }
      this.channel = next
    },

    addToCart({ product_id, variant_id, product_name, variant_name, unit_price, channel }) {
      const ch = String(channel || this.channel || 'DINE_IN').toUpperCase()

      // Patch-6 rule: DELIVERY cannot be mixed with DINE_IN/TAKEAWAY in 1 transaction
      const existingChannels = Array.from(new Set((this.items || []).map((x) => String(x.channel || '').toUpperCase()).filter(Boolean)))
      const nextChannels = Array.from(new Set([...existingChannels, ch]))
      const isMixed = nextChannels.length > 1
      if (isMixed) {
        const allowed = ['DINE_IN', 'TAKEAWAY']
        const diff = nextChannels.filter((x) => !allowed.includes(x))
        if (diff.length) {
          this.ui.payment.error = 'Tidak bisa gabungkan DELIVERY dengan Dine In/Takeaway dalam 1 transaksi.'
          return
        }
      }

      const key = makeKey(product_id, variant_id, ch)
      const existing = this.items.find((x) => x.key === key)
      if (existing) {
        existing.qty += 1
        existing.line_total = existing.qty * existing.unit_price
        return
      }

      const price = Number(unit_price || 0)
      this.items.push({
        key,
        channel: ch,
        product_id,
        variant_id: variant_id || null,
        product_name,
        variant_name: variant_name || null,
        unit_price: price,
        qty: 1,
        note: null,
        line_total: price,
        locked: false,
        locked_qty: 0,
      })
    },

    openCartItem(itemKey) {
      const it = this.items.find((x) => x.key === itemKey)
      if (!it) return
      this.ui.cartItem.open = true
      this.ui.cartItem.key = itemKey
      this.ui.cartItem.error = null
    },

    closeCartItem() {
      this.ui.cartItem.open = false
      this.ui.cartItem.key = null
      this.ui.cartItem.error = null
    },

    setCartItemNote(itemKey, note) {
      const it = this.items.find((x) => x.key === itemKey)
      if (!it) return
      if (it.locked) {
        this.ui.cartItem.error = 'Item dari Save Bill tidak bisa diubah.'
        return
      }
      const n = String(note || '').trim()
      it.note = n ? n : null
    },

    setCartItemChannel(itemKey, nextChannel) {
      const it = this.items.find((x) => x.key === itemKey)
      if (!it) return
      if (it.locked) {
        this.ui.cartItem.error = 'Item dari Save Bill tidak bisa diubah.'
        return
      }
      const ch = String(nextChannel || it.channel || 'DINE_IN').toUpperCase()
      // Enforce existing rule: DELIVERY cannot be mixed with DINE_IN/TAKEAWAY
      const otherChannels = Array.from(
        new Set((this.items || []).filter((x) => x.key !== itemKey).map((x) => String(x.channel || '').toUpperCase()).filter(Boolean))
      )
      const nextChannels = Array.from(new Set([...otherChannels, ch]))
      if (nextChannels.length > 1) {
        const allowed = ['DINE_IN', 'TAKEAWAY']
        const diff = nextChannels.filter((x) => !allowed.includes(x))
        if (diff.length) {
          this.ui.cartItem.error = 'Tidak bisa gabungkan DELIVERY dengan Dine In/Takeaway dalam 1 transaksi.'
          return
        }
      }

      const newKey = `${ch}::${it.product_id}::${it.variant_id || 'BASE'}`
      if (newKey === it.key) {
        it.channel = ch
        return
      }

      const existing = this.items.find((x) => x.key === newKey)
      if (existing) {
        existing.qty += it.qty
        existing.line_total = existing.qty * existing.unit_price
        // prefer keep existing note; if empty, bring from source
        if (!existing.note && it.note) existing.note = it.note
        // remove source
        this.items = this.items.filter((x) => x.key !== it.key)
        // update modal key to target
        this.ui.cartItem.key = existing.key
        return
      }

      it.channel = ch
      it.key = newKey
      this.ui.cartItem.key = newKey
    },

    incQty(itemKey) {
      const it = this.items.find((x) => x.key === itemKey)
      if (!it) return
      it.qty += 1
      it.line_total = it.qty * it.unit_price
    },

    decQty(itemKey) {
      const it = this.items.find((x) => x.key === itemKey)
      if (!it) return
      // Patch-8: if item is part of saved bill, don't allow qty drop below locked_qty
      if (it.locked && Number(it.locked_qty || 0) > 0) {
        const nextQty = it.qty - 1
        if (nextQty < Number(it.locked_qty || 0)) {
          this.ui.payment.error = 'Item dari Save Bill tidak bisa dikurangi / dihapus.'
          return
        }
      }
      it.qty -= 1
      if (it.qty <= 0) {
        this.items = this.items.filter((x) => x.key !== itemKey)
        return
      }
      it.line_total = it.qty * it.unit_price
    },

    removeItem(itemKey) {
      const it = this.items.find((x) => x.key === itemKey)
      if (it?.locked) {
        this.ui.payment.error = 'Item dari Save Bill tidak bisa dihapus.'
        return
      }
      this.items = this.items.filter((x) => x.key !== itemKey)
    },

    // -------------------------
    // Product tap / variants
    // -------------------------
    async tapProduct(product) {
      if (!product?.id) return

      // Patch: Bill Name wajib sebelum pesan
      if (!String(this.bill_name || '').trim()) {
        this.openBillName('BILL_NAME')
        return
      }

      const variants = product?.variants || []
      const sellable = variants.filter((v) => v.is_active !== false)

      if (!sellable.length) {
        this.ui.payment.error = `No variants/prices for "${product.name}".`
        return
      }

      if (sellable.length > 1) {
        this.openVariant(product, sellable)
        return
      }

      const v = sellable[0]
      const price = this._getVariantPriceForChannel(v, this.channel)

      if (!price) {
        this.ui.payment.error = `Price not set for "${product.name}" (${this.channel}).`
        return
      }

      this.addToCart({
        product_id: product.id,
        variant_id: v.id,
        product_name: product.name,
        variant_name: v.name,
        unit_price: price,
      })
    },

    openVariant(product, variants) {
      this.ui.variant.open = true
      this.ui.variant.product = product
      this.ui.variant.variants = variants || []
    },

    closeVariant() {
      this.ui.variant.open = false
      this.ui.variant.product = null
      this.ui.variant.variants = []
    },

    chooseVariant(variant) {
      const product = this.ui.variant.product
      if (!product?.id || !variant?.id) return

      const price = this._getVariantPriceForChannel(variant, this.channel)
      if (!price) {
        this.ui.payment.error = `Price not set for "${product.name}" - ${variant.name} (${this.channel}).`
        return
      }

      this.addToCart({
        product_id: product.id,
        variant_id: variant.id,
        product_name: product.name,
        variant_name: variant.name,
        unit_price: price,
      })

      this.closeVariant()
    },

    // -------------------------
    // Discount / payment
    // -------------------------
    openDiscount() {
      this.ui.discount.open = true
    },

    closeDiscount() {
      this.ui.discount.open = false
    },

    setDiscount(type = 'NONE', value = 0, reason = null) {
      const t = ['NONE', 'PERCENT', 'FIXED'].includes(type) ? type : 'NONE'
      const v = Math.max(0, Number(value || 0))

      // Manual discount always clears package discounts
      this.appliedDiscountPackages = []
      if (t === 'NONE') {
        this.discount = { type: 'NONE', value: 0, reason: null }
        return
      }

      this.discount = { type: t, value: v, reason: reason ?? this.discount.reason ?? null }
    },

    toggleDiscountPackage(pkg) {
      if (!pkg || !pkg.id) return

      // Using package discounts clears manual discount
      this.discount = { type: 'NONE', value: 0, reason: null }

      if (!Array.isArray(this.appliedDiscountPackages)) this.appliedDiscountPackages = []

      const id = String(pkg.id)
      const idx = this.appliedDiscountPackages.findIndex((x) => String(x?.id) === id)
      if (idx >= 0) {
        this.appliedDiscountPackages.splice(idx, 1)
        return
      }

      this.appliedDiscountPackages.push({
        id,
        code: String(pkg.code || '').trim() || null,
        name: pkg.name || '',
        applies_to: String(pkg.applies_to || '').toUpperCase(),
        discount_type: String(pkg.discount_type || '').toUpperCase(),
        discount_value: Number(pkg.discount_value || 0),
        product_ids: Array.isArray(pkg.product_ids) ? pkg.product_ids.map(String) : [],
        customer_ids: Array.isArray(pkg.customer_ids) ? pkg.customer_ids.map(String) : [],
      })
    },

    clearDiscountPackages() {
      this.appliedDiscountPackages = []
    },

    openPayment() {
      this.ui.payment.open = true
      this.ui.payment.error = null
      if (!this.paymentMethods.length) this.loadPaymentMethods()
    },

    closePayment() {
      this.ui.payment.open = false
      this.ui.payment.error = null
    },

    selectPaymentMethod(pm) {
      this.ui.payment.method = pm
      this.ui.payment.error = null
    },

    async checkout(amountPaid) {
      if (this.loading.checkout) return
      this.loading.checkout = true

      try {
        const outletId = this.outlet?.id || this.outlet?.outlet_id || null
        if (!outletId) {
          this.ui.payment.error = 'Outlet not found. Ensure /outlet returns outlet.'
          return
        }

        if (!this.ui.payment.method?.id) {
          this.ui.payment.error = 'Please choose payment method.'
          return
        }

        const method = this.ui.payment.method || {}
        const methodTag = String(method.type || method.code || method.method || method.name || '')
          .toUpperCase()
        const isCash =
          methodTag === 'CASH' ||
          methodTag.includes('CASH') ||
          String(method.name || '').toLowerCase().includes('cash')

        const payAmount = Number(amountPaid || 0)
        if (isCash && payAmount < this.total) {
          this.ui.payment.error = 'Paid amount is less than grand total.'
          return
        }
        const itemChannels = Array.from(
          new Set((this.items || []).map((x) => String(x.channel || this.channel || '').toUpperCase()).filter(Boolean))
        )
        const saleChannel = itemChannels.length > 1 ? 'MIXED' : (itemChannels[0] || String(this.channel || 'DINE_IN').toUpperCase())

        const payload = {
          channel: saleChannel,
          bill_name: String(this.bill_name || '').trim() || 'GUEST',
          customer_id: this.customer?.id || null,
          // Discount engine:
          // - If packages are applied => send discounts: [{discount_id}]
          // - Else => send manual discount (discount: {type,value,reason})
          discount: {
            type: this.discount.type,
            value: this.discount.value,
            reason: this.discount.type === 'NONE' ? null : this.discount.reason || null,
          },
          // Legacy field (ignored by backend; server will compute from default tax)
          tax_percent: Number(this.tax_percent || 0),
          items: this.items.map((it) => ({
            channel: String(it.channel || this.channel || 'DINE_IN').toUpperCase(),
            product_id: it.product_id,
            variant_id: it.variant_id,
            qty: it.qty,
            note: it.note || null,
          })),
          payment: {
            payment_method_id: this.ui.payment.method.id,
            amount: isCash ? payAmount : this.total,
          },
        }

        const applied = Array.isArray(this.appliedDiscountPackages) ? this.appliedDiscountPackages : []
        if (applied.length > 0) {
          payload.discounts = applied
            .filter((x) => x && x.id)
            .map((x) => ({ discount_id: String(x.id) }))
          // avoid confusing backend with manual discount fields
          payload.discount = { discount_id: null, type: 'NONE', value: 0, reason: null }
        }

        // Admin fallback: if X-Outlet-Id header is not propagated by environment,
        // include outlet_id in payload (backend will only accept this for admin users).
        const fb = this._outletFallbackParam()
        if (fb?.outlet_id) payload.outlet_id = fb.outlet_id

        const res = await api.post('/pos/checkout', payload)
        const sale = res?.data?.data || res?.data

        this.lastReceipt = {
          ...sale,
          outlet: sale?.outlet || this.outlet,
          cashier: sale?.cashier || { name: this.cashierName },
          items: sale?.items || sale?.sale_items || [],
          payment:
            (sale?.payments && sale.payments[0]) ||
            sale?.payment ||
            (sale?.sale_payments && sale.sale_payments[0]) ||
            null,
        }

        // Patch-8: if this checkout was from a saved bill, remove it from local storage
        if (this.currentBillId) {
          this.removeSavedBill(this.currentBillId)
          this.currentBillId = null
        }

        // success: clear cart + meta, keep lastReceipt
        this.clearCartItems()
        this.resetSaleMeta()

        this.closePayment()
        this.openReceipt()

        // PATCH13: Auto print queue has been removed.
        // Printing all (receipt -> kitchen -> bar -> table) is now manual via a button in ReceiptModal.
      } catch (err) {
        const e = extractApiError(err)
        this.ui.payment.error = withRequestId(e.message || 'Checkout failed.', e.requestId)
      } finally {
        this.loading.checkout = false
      }
    },

    openReceipt() {
      this.ui.receipt.open = true
    },

    closeReceipt() {
      this.ui.receipt.open = false
    },
  },
})
