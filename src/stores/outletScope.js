import { defineStore } from 'pinia'
import { api } from '@/lib/api'

const LS_KEY = 'simplepos.outlet_scope'

export const useOutletScopeStore = defineStore('outletScope', {
  state: () => ({
    outlets: [],
    mode: 'ALL', // ALL | ONE
    outletId: null,
    loading: false,
  }),

  getters: {
    headerValue(state) {
      return state.mode === 'ALL' ? 'ALL' : (state.outletId || 'ALL')
    },
  },

  actions: {
    hydrateFromStorage() {
      try {
        const raw = localStorage.getItem(LS_KEY)
        if (!raw) return
        const obj = JSON.parse(raw)
        if (obj?.mode === 'ONE' && obj?.outletId) {
          this.mode = 'ONE'
          this.outletId = String(obj.outletId)
        } else {
          this.mode = 'ALL'
          this.outletId = null
        }
      } catch {
        // ignore
      }
    },

    persist() {
      localStorage.setItem(LS_KEY, JSON.stringify({ mode: this.mode, outletId: this.outletId }))
    },

    async loadOutlets() {
      this.loading = true
      try {
        const res = await api.get('/outlets')
        this.outlets = res?.data?.data?.items || []
      } finally {
        this.loading = false
      }
    },

    setAll() {
      this.mode = 'ALL'
      this.outletId = null
      this.persist()
    },

    setOutlet(id) {
      this.mode = 'ONE'
      this.outletId = id ? String(id) : null
      this.persist()
    },
  },
})
