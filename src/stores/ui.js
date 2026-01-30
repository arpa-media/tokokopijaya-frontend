import { defineStore } from "pinia";

export const useUiStore = defineStore("ui", {
  state: () => ({
    toast: {
      open: false,
      type: "info", // info | success | error | warning
      message: "",
      hint: "",
    },
  }),
  actions: {
    showToast(type, message, hint = "") {
      this.toast.open = true;
      this.toast.type = type;
      this.toast.message = message;
      this.toast.hint = hint;

      window.clearTimeout(this._t);
      this._t = window.setTimeout(() => {
        this.toast.open = false;
      }, 2500);
    },
    hideToast() {
      this.toast.open = false;
    },
  },
});
