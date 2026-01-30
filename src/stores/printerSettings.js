import { defineStore } from 'pinia'

// PATCH14-PRINTER-SETTINGS-01
// Local-only printer settings (web) with future Capacitor projection.

const LS_KEY = 'pos_printer_settings_v1'

function readLS() {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

function writeLS(data) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(data))
  } catch {
    // ignore
  }
}

function defaultState() {
  return {
    enabled_jobs: {
      receipt: true,
      kitchen: true,
      bar: true,
      table: true,
    },
    // Web-based printing usually can't choose physical printer per job.
    // We still store the mapping so Capacitor can project it later.
    printer_map: {
      receipt: 'default',
      kitchen: 'default',
      bar: 'default',
      table: 'default',
    },
  }
}

export const usePrinterSettingsStore = defineStore('printerSettings', {
  state: () => {
    const s = defaultState()
    const saved = readLS()
    return saved ? { ...s, ...saved } : s
  },
  actions: {
    persist() {
      writeLS({
        enabled_jobs: this.enabled_jobs,
        printer_map: this.printer_map,
      })
    },
    setJobEnabled(key, val) {
      if (!(key in this.enabled_jobs)) return
      this.enabled_jobs[key] = !!val
      this.persist()
    },
    setPrinter(job, printerKey) {
      if (!(job in this.printer_map)) return
      this.printer_map[job] = String(printerKey || 'default')
      this.persist()
    },
    reset() {
      const s = defaultState()
      this.enabled_jobs = s.enabled_jobs
      this.printer_map = s.printer_map
      this.persist()
    },
  },
})
