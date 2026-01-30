import { defineStore } from "pinia";
import { SALES_CHANNELS } from "../lib/constants";

/**
 * Cart item shape:
 * {
 *   key: string, // variant id
 *   product_id: string,
 *   variant_id: string,
 *   product_name: string,
 *   variant_name: string,
 *   qty: number,
 *   pricesByChannel: { [channelKey]: number } // client estimate only
 * }
 */
export const useCartStore = defineStore("cart", {
  state: () => ({
    channel: "DINE_IN",
    items: []
  }),

  getters: {
    subtotal(state) {
      const ch = state.channel;
      return state.items.reduce((sum, it) => {
        const unit = Number(it?.pricesByChannel?.[ch] ?? 0);
        return sum + unit * Number(it.qty || 0);
      }, 0);
    },
    isEmpty(state) {
      return state.items.length === 0;
    },
    allowedChannels() {
      return SALES_CHANNELS;
    }
  },

  actions: {
    setChannel(channel) {
      this.channel = channel;
    },

    clear() {
      this.items = [];
    },

    addVariant({ product, variant, pricesByChannel }) {
      const key = String(variant.id);
      const existing = this.items.find((x) => x.key === key);
      if (existing) {
        existing.qty += 1;
        return;
      }

      this.items.push({
        key,
        product_id: String(product.id),
        variant_id: String(variant.id),
        product_name: product.name || "",
        variant_name: variant.name || "",
        qty: 1,
        pricesByChannel: pricesByChannel || {}
      });
    },

    inc(variantId) {
      const key = String(variantId);
      const it = this.items.find((x) => x.key === key);
      if (it) it.qty += 1;
    },

    dec(variantId) {
      const key = String(variantId);
      const it = this.items.find((x) => x.key === key);
      if (!it) return;
      it.qty -= 1;
      if (it.qty <= 0) {
        this.items = this.items.filter((x) => x.key !== key);
      }
    },

    setQty(variantId, qty) {
      const key = String(variantId);
      const it = this.items.find((x) => x.key === key);
      if (!it) return;
      const n = Number(qty);
      if (!Number.isFinite(n) || n <= 0) {
        this.items = this.items.filter((x) => x.key !== key);
        return;
      }
      it.qty = Math.min(999, Math.floor(n));
    },

    remove(variantId) {
      const key = String(variantId);
      this.items = this.items.filter((x) => x.key !== key);
    },

    /**
     * Payload for backend M6:
     * { channel, items: [{variant_id, qty}], payment: {...} }
     */
    toCheckoutItems() {
      return this.items.map((it) => ({
        variant_id: it.variant_id,
        qty: it.qty
      }));
    }
  }
});
