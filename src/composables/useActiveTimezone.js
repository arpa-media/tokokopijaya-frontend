import { computed } from "vue";
import { useAuthStore } from "@/stores/auth";
import { useOutletScopeStore } from "@/stores/outletScope";

const DEFAULT_TZ = "Asia/Jakarta";

/**
 * Compute active timezone based on outlet context.
 * Rules:
 * - Locked users (cashier/manager with user.outlet_id): use user's outlet timezone if present.
 * - Admin: if scope ONE, use selected outlet timezone; if ALL, fallback DEFAULT_TZ.
 */
export function useActiveTimezone() {
  const auth = useAuthStore();
  const outletScope = useOutletScopeStore();

  const activeTimeZone = computed(() => {
    // Locked users: use profile outlet timezone
    const userOutletTz = auth.user?.outlet?.timezone;
    if (auth.user?.outlet_id) return userOutletTz || DEFAULT_TZ;

    // Admin: scope ONE
    if (outletScope.mode === "ONE" && outletScope.outletId) {
      const found = (outletScope.outlets || []).find(
        (o) => String(o.id) === String(outletScope.outletId)
      );
      return found?.timezone || DEFAULT_TZ;
    }

    // Admin: ALL
    return DEFAULT_TZ;
  });

  return { activeTimeZone };
}
