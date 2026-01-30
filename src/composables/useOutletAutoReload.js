import { watch } from 'vue'
import { useOutletScopeStore } from '@/stores/outletScope'

/**
 * Auto-run callback when outlet scope header changes (Admin selector).
 *
 * Why: Admin can switch between ALL / Outlet. We want list pages to refresh
 * without manual reload.
 *
 * - Debounced to avoid double fetch when multiple state updates happen.
 * - By default, skips initial run (pages already load onMounted).
 */
export function useOutletAutoReload(callback, opts = {}) {
  const outletScope = useOutletScopeStore()

  const {
    debounceMs = 150,
    immediate = false,
  } = opts

  let t = null
  watch(
    () => outletScope.headerValue,
    () => {
      if (t) window.clearTimeout(t)
      t = window.setTimeout(() => {
        callback?.()
      }, debounceMs)
    },
    { immediate }
  )
}
