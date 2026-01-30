import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "../stores/auth";
import { useOutletScopeStore } from "../stores/outletScope";
import { can } from "../lib/ability";

import LoginPage from "../pages/LoginPage.vue";
import PortalMenuPage from "../pages/PortalMenuPage.vue";
import LoginAdminPage from "../pages/LoginAdminPage.vue";
import LoginCashierPage from "../pages/LoginCashierPage.vue";

import DashboardPage from "../pages/DashboardPage.vue";
import OutletSettingsPage from "../pages/OutletSettingsPage.vue";
import CategoriesPage from "../pages/CategoriesPage.vue";
import CustomersPage from "../pages/CustomersPage.vue";
import CustomerDetailPage from "../pages/CustomerDetailPage.vue";
import ProductsPage from "../pages/ProductsPage.vue";
import ProductDetailPage from "../pages/ProductDetailPage.vue";
import PaymentMethodsPage from "../pages/PaymentMethodsPage.vue";
import PaymentMethodDetailPage from "../pages/PaymentMethodDetailPage.vue";
import TaxesPage from "../pages/TaxesPage.vue";
import PosPage from "../pages/PosPage.vue";
import SalesHistoryPage from "../pages/SalesHistoryPage.vue";
import ReportsPage from "../pages/ReportsPage.vue";
import CashierReportPage from "../pages/CashierReportPage.vue";
import SaleDetailPage from "../pages/SaleDetailPage.vue";
import ReceiptPrintPage from "../pages/ReceiptPrintPage.vue";
import KitchenPrintPage from "../pages/KitchenPrintPage.vue";
import BarPrintPage from "../pages/BarPrintPage.vue";
import TablePrintPage from "../pages/TablePrintPage.vue";
import CashierReportPrintPage from "../pages/CashierReportPrintPage.vue";
import CancelRequestsPage from "../pages/CancelRequestsPage.vue";
import DummyPage from "../pages/DummyPage.vue";
import PrinterSettingsPage from "../pages/PrinterSettingsPage.vue";

// import BarPrintPage from "../pages/BarPrintPage.vue";
// import TablePrintPage from "../pages/TablePrintPage.vue";
// import CancelRequestsPage from "../pages/CancelRequestsPage.vue";
// import DummyPage from "../pages/DummyPage.vue";
// import BarPrintPage from "../pages/BarPrintPage.vue";
// import TablePrintPage from "../pages/TablePrintPage.vue";
// import CancelRequestsPage from "../pages/CancelRequestsPage.vue";
// import DummyPage from "../pages/DummyPage.vue";
import AddonsPage from '../pages/AddonsPage.vue'
import CashierSaleDetailPage from "../pages/CashierSaleDetailPage.vue";
import DiscountsPage from "../pages/DiscountsPage.vue";

import AppLayout from "../layouts/AppLayout.vue";
import CashierLayout from "../layouts/CashierLayout.vue";

function isCashierOnly(user) {
  const roles = user?.roles || [];
  const isPosRole = roles.includes("cashier") || roles.includes("squad");
  const isBoRole = roles.includes("admin") || roles.includes("manager") || roles.includes("manajer");
  return isPosRole && !isBoRole;
}

function defaultAuthedRoute(auth) {
  return isCashierOnly(auth?.user) ? { name: "cashier-pos" } : { name: "dashboard" };
}

function fallbackAllowedRoute(auth) {
  if (isCashierOnly(auth?.user) && can(auth?.permissions || [], "pos.checkout")) return { name: "cashier-pos" };
  if (can(auth?.permissions || [], "pos.checkout")) return { name: "pos" };
  if (can(auth?.permissions || [], "dashboard.view")) return { name: "dashboard" };
  return { name: "login" };
}

const routes = [
  { path: "/login", name: "login", component: LoginPage, meta: { public: true } },
  { path: "/portal", name: "portal", component: PortalMenuPage, meta: { public: true } },
  { path: "/login/backoffice/sales", name: "login-backoffice-sales", component: LoginAdminPage, meta: { public: true } },
  { path: "/login/pos", name: "login-pos", component: LoginCashierPage, meta: { public: true } },

  // Shared (print) routes: accessible for cashier & admin
  { path: "/receipts/:id/print", name: "receipt-print", component: ReceiptPrintPage, meta: { requiresAuth: true, area: "shared" } },
  { path: "/kitchen/:id/print", name: "kitchen-print", component: KitchenPrintPage, meta: { requiresAuth: true, area: "shared" } },
  { path: "/bar/:id/print", name: "bar-print", component: BarPrintPage, meta: { requiresAuth: true, area: "shared" } },
  { path: "/table/:id/print", name: "table-print", component: TablePrintPage, meta: { requiresAuth: true, area: "shared" } },
  // PATCH-REPORT-01: Cashier report print (combined receipt for one cashier)
  // PATCH13: Cashier report is available for cashier users (permission handled by backend).
  { path: "/cashier-report/:cashierId/print", name: "cashier-report-print", component: CashierReportPrintPage, meta: { requiresAuth: true, area: "shared" } },


  // Cashier area (no sidebar/topbar; bottom nav)
  {
    path: "/c",
    component: CashierLayout,
    meta: { requiresAuth: true, area: "cashier" },
    children: [
      { path: "", redirect: { name: "cashier-pos" } },
      { path: "dashboard", name: "cashier-dashboard", component: DashboardPage, meta: { requiresAuth: true, ability: "dashboard.view", area: "cashier" } },
      { path: "sales", name: "cashier-sales", component: SalesHistoryPage, meta: { requiresAuth: true, ability: "sale.view", area: "cashier" } },
      // PATCH-REPORT-02: move Cashier Report entry into POS area (Sales menu)
      { path: "cashier-report", name: "cashier-cashier-report", component: CashierReportPage, meta: { requiresAuth: true, area: "cashier" } },
      { path: "sales/:id", name: "cashier-sale-detail", component: CashierSaleDetailPage, meta: { requiresAuth: true, ability: "sale.view", area: "cashier" } },
      { path: "pos", name: "cashier-pos", component: PosPage, meta: { requiresAuth: true, ability: "pos.checkout", area: "cashier" } },
      // PATCH14-PRINTER-SETTINGS-02: printer settings in bottom nav
      { path: "printer", name: "cashier-printer", component: PrinterSettingsPage, meta: { requiresAuth: true, ability: "pos.checkout", area: "cashier" } },
    ],
  },

  // Admin area (existing layout)
  {
    path: "/",
    component: AppLayout,
    meta: { requiresAuth: true },
    children: [
      { path: "", redirect: { name: "dashboard" } },
      { path: "dashboard", name: "dashboard", component: DashboardPage, meta: { requiresAuth: true, ability: "dashboard.view" } },

      { path: "categories", name: "categories", component: CategoriesPage, meta: { requiresAuth: true, ability: "category.view" } },
      { path: "customers", name: "customers", component: CustomersPage, meta: { requiresAuth: true, ability: "customer.view" } },
      { path: "customers/:id", name: "customer-detail", component: CustomerDetailPage, meta: { requiresAuth: true, ability: "customer.view" } },


      { path: "products", name: "products", component: ProductsPage, meta: { requiresAuth: true, ability: "product.view" } },
      { path: "products/:id", name: "product-detail", component: ProductDetailPage, meta: { requiresAuth: true, ability: "product.view" } },

      { path: "payment-methods", name: "payment-methods", component: PaymentMethodsPage, meta: { requiresAuth: true, ability: "payment_method.view" } },
      { path: "payment-methods/:id", name: "payment-method-detail", component: PaymentMethodDetailPage, meta: { requiresAuth: true, ability: "payment_method.view" } },

      { path: "taxes", name: "taxes", component: TaxesPage, meta: { requiresAuth: true, ability: "taxes.view" } },
      { path: "bill-of-material", name: "bill-of-material", component: DummyPage, meta: { requiresAuth: true } },
      { path: "check-stock", name: "check-stock", component: DummyPage, meta: { requiresAuth: true } },
      { path: "request-stock", name: "request-stock", component: DummyPage, meta: { requiresAuth: true } },
      { path: "users", name: "users", component: DummyPage, meta: { requiresAuth: true } },


{ path: '/addons', name: 'addons', component: AddonsPage, meta: { requiresAuth: true } },

      { path: "sales", name: "sales", component: SalesHistoryPage, meta: { requiresAuth: true, ability: "sale.view" } },
      // PATCH-REPORT-01: Cashier report entry (from Sales)
      { path: "sales/cashier-report", name: "cashier-report", component: CashierReportPage, meta: { requiresAuth: true } },
      { path: "sales/:id", name: "sale-detail", component: SaleDetailPage, meta: { requiresAuth: true, ability: "sale.view" } },
      { path: "cancel-requests", name: "cancel-requests", component: CancelRequestsPage, meta: { requiresAuth: true, ability: "sale.cancel.approve" } },

      { path: "reports", name: "reports", component: ReportsPage, meta: { requiresAuth: true, ability: "report.view" } },

      // Discounts (requires single-outlet scope)
      { path: "discounts", name: "discounts", component: DiscountsPage, meta: { requiresAuth: true, ability: "discount.view" } },

      { path: "settings/outlet", name: "settings-outlet", component: OutletSettingsPage, meta: { requiresAuth: true, ability: "outlet.view" } },
    ],
  },
];

const router = createRouter({ history: createWebHistory(), routes });

router.beforeEach(async (to) => {
  const auth = useAuthStore();
  const outletScope = useOutletScopeStore();
  await auth.bootstrap();

  // Enforce outlet scope UX for outlet-locked users (cashier/manager)
  try {
    if (auth?.user?.outlet_id) {
      outletScope.setOutlet(auth.user.outlet_id);
    } else {
      // admin: keep last selection from storage
      if (!outletScope?.mode) outletScope.hydrateFromStorage();

      // If admin is in ALL scope, some pages require a single outlet scope.
      // To avoid confusing 422 OUTLET_REQUIRED, auto-pick the first outlet.
      const needsSingleOutlet = [
        'products',
        'product-detail',
        'payment-methods',
        'payment-method-detail',
        'discounts',
        'customers',
        'customer-detail',
        'pos',
        'settings-outlet',
      ].includes(String(to.name || ''));

      if (needsSingleOutlet && outletScope.mode === 'ALL') {
        if (!Array.isArray(outletScope.outlets) || outletScope.outlets.length === 0) {
          await outletScope.loadOutlets();
        }
        if (Array.isArray(outletScope.outlets) && outletScope.outlets.length > 0) {
          outletScope.setOutlet(outletScope.outlets[0].id);
        }
      }
    }
  } catch {
    // ignore
  }

  if (to.meta.public) {
    if (auth.isAuthed && String(to.name || "").startsWith("login")) {
      return defaultAuthedRoute(auth);
    }
    return true;
  }

  if (to.meta.requiresAuth && !auth.isAuthed) {
    return { name: "login", query: { next: to.fullPath } };
  }

  // Area guard:
  // - Cashier-only users must stay in cashier area
  // - Admin/manager should not enter cashier UI
  const area = to.meta.area;
  if (auth.isAuthed) {
    if (area === "shared") {
      // allow both cashier-only and admin/manager
    } else if (area === "cashier") {
      if (!isCashierOnly(auth.user)) return { name: "dashboard" };
    } else {
      if (isCashierOnly(auth.user)) return { name: "cashier-pos" };
    }
  }

  // Ability guard
  const ability = to.meta.ability;
  if (to.meta.requiresAuth && ability) {
    if (!can(auth.permissions, ability)) return fallbackAllowedRoute(auth);
  }

  return true;
});

export default router;
