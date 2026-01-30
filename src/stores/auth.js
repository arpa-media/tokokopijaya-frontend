import { defineStore } from "pinia";
import { api } from "../lib/api";

const TOKEN_KEY = "pos_token_v1";
const USER_KEY = "pos_user_v1";
const PERMS_KEY = "pos_perms_v1";
const NEXT_KEY = "pos_next_v1";

export const useAuthStore = defineStore("auth", {
  state: () => ({
    token: null,
    user: null,
    permissions: [],
    bootstrapped: false,
  }),

  getters: {
    isAuthed: (s) => !!s.token,
  },

  actions: {
    async bootstrap() {
      if (this.bootstrapped) return;
      this.bootstrapped = true;

      try {
        this.token = localStorage.getItem(TOKEN_KEY);
        const u = localStorage.getItem(USER_KEY);
        const p = localStorage.getItem(PERMS_KEY);
        this.user = u ? JSON.parse(u) : null;
        this.permissions = p ? JSON.parse(p) : [];
      } catch {
        this.token = null;
        this.user = null;
        this.permissions = [];
      }
    },

    async login(payload) {
      const nisj = payload?.nisj;
      const password = payload?.password;

      const login_as = payload?.login_as;
      const outlet_code = payload?.outlet_code;

      // Backend P1A: POST /auth/login expects { nisj, password }
      const res = await api.post("/auth/login", { nisj, password, login_as, outlet_code });
      const data = res?.data?.data;

      this.token = data?.token || null;
      this.user = data?.user || null;
      // Keep permissions source consistent with router guard (abilities from token)
      this.permissions = data?.abilities || [];

      if (this.token) localStorage.setItem(TOKEN_KEY, this.token);
      else localStorage.removeItem(TOKEN_KEY);

      localStorage.setItem(USER_KEY, JSON.stringify(this.user || null));
      localStorage.setItem(PERMS_KEY, JSON.stringify(this.permissions || []));
      return data;
    },

    async logout() {
      try {
        // best-effort
        await api.post("/auth/logout");
      } catch {
        // ignore
      } finally {
        this.clearLocal();
      }
    },

    async forceLogout(next = "") {
      // Store next for login redirect
      try {
        if (next) localStorage.setItem(NEXT_KEY, next);
      } catch {
        // ignore
      }

      this.clearLocal();

      // redirect to login (hard redirect safe)
      const path = window.location.pathname || "/";
      // if already on any login screen, don't hard-navigate (avoid loops)
      if (!path.startsWith("/login")) {
        window.location.href = next ? `/login?next=${encodeURIComponent(next)}` : "/login";
      }
    },

    pullNextAfterLogin() {
      try {
        const next = localStorage.getItem(NEXT_KEY);
        if (next) localStorage.removeItem(NEXT_KEY);
        return next || "";
      } catch {
        return "";
      }
    },

    clearLocal() {
      this.token = null;
      this.user = null;
      this.permissions = [];
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(PERMS_KEY);
    },
  },
});
