import { createApp } from "vue";
import { createPinia } from "pinia";
import router from "./router";
import App from "./App.vue";

import { setApiStores } from "./lib/api";
import { useAuthStore } from "./stores/auth";
import { useUiStore } from "./stores/ui";
import { useOutletScopeStore } from "./stores/outletScope";

import "./app.css";

const app = createApp(App);

const pinia = createPinia();
app.use(pinia);

const auth = useAuthStore();
const ui = useUiStore();
const outletScope = useOutletScopeStore();

// Hydrate outlet scope from storage first (admin can keep last selection)
outletScope.hydrateFromStorage();

// If user is outlet-locked (cashier/manager), enforce single outlet scope.
// This is UX only; server enforces scope regardless.
try {
  if (auth?.user?.outlet_id) {
    outletScope.setOutlet(auth.user.outlet_id);
  }
} catch {
  // ignore
}

setApiStores(auth, ui, outletScope);

app.use(router);
app.mount("#app");
