// PATCH-PRINT-QUEUE-01
// Helper to sequentially open print pages (Receipt, Kitchen, Bar, Table)
// after a successful payment.

export function startPosPrintQueue(saleId, opts = {}) {
  const id = String(saleId || '').trim()
  if (!id) return

  const base = String(opts.baseUrl || '').trim() // optional, normally ''
  const from = String(opts.from || 'pos')
  const delayMs = Number(opts.delayMs || 350)

  // Opts.jobs can be:
  // - array: ['receipt','kitchen',...]
  // - object: { receipt:true, kitchen:false, ... }
  const enabled = normalizeJobs(opts.jobs)

  const routeMap = {
    receipt: `${base}/receipts/${encodeURIComponent(id)}/print?auto=1&from=${encodeURIComponent(from)}`,
    kitchen: `${base}/kitchen/${encodeURIComponent(id)}/print?auto=1&from=${encodeURIComponent(from)}`,
    bar: `${base}/bar/${encodeURIComponent(id)}/print?auto=1&from=${encodeURIComponent(from)}`,
    table: `${base}/table/${encodeURIComponent(id)}/print?auto=1&from=${encodeURIComponent(from)}`,
  }

  const routes = enabled.map((k) => routeMap[k]).filter(Boolean)

  // NOTE:
  // - In many kiosk/webview environments, opening multiple tabs is allowed.
  // - We keep best-effort: if popup blocked, cashier can still print from Receipt modal.
  routes.forEach((url, i) => {
    setTimeout(() => {
      try {
        const w = window.open(url, `_blank`)
        if (w && typeof w.focus === 'function') w.focus()
      } catch {
        // ignore
      }
    }, i * delayMs)
  })
}

function normalizeJobs(input) {
  const all = ['receipt', 'kitchen', 'bar', 'table']
  if (!input) return all

  if (Array.isArray(input)) {
    const set = new Set(input.map((x) => String(x || '').toLowerCase()))
    return all.filter((k) => set.has(k))
  }

  if (typeof input === 'object') {
    return all.filter((k) => !!input[k])
  }

  return all
}
