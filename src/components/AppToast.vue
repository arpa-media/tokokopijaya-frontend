<template>
  <Transition
    enter-active-class="transition ease-out duration-200"
    enter-from-class="opacity-0 translate-y-2"
    enter-to-class="opacity-100 translate-y-0"
    leave-active-class="transition ease-in duration-150"
    leave-from-class="opacity-100 translate-y-0"
    leave-to-class="opacity-0 translate-y-2"
  >
    <div
      v-if="toast.open"
      class="fixed z-[9999] w-[calc(100vw-2rem)] max-w-sm"
      :class="positionClass"
      role="status"
      aria-live="polite"
    >
      <div
        class="flex items-start gap-3 rounded-2xl border bg-white p-4 shadow-lg"
        :class="borderClass"
      >
        <div
          class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
          :class="iconWrapClass"
          aria-hidden="true"
        >
          <span class="text-base leading-none">{{ icon }}</span>
        </div>

        <div class="min-w-0 flex-1">
          <div class="text-sm font-extrabold" :class="titleClass">{{ toast.message }}</div>
          <div v-if="toast.hint" class="mt-1 text-xs font-semibold text-gray-500 break-words">
            {{ toast.hint }}
          </div>
        </div>

        <button
          type="button"
          class="-mr-1 inline-flex h-9 w-9 items-center justify-center rounded-xl text-gray-500 hover:bg-gray-50 hover:text-gray-900 active:scale-[0.99]"
          aria-label="Close"
          @click="ui.hideToast()"
        >
          ✕
        </button>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { computed } from 'vue'
import { useUiStore } from '@/stores/ui'

const ui = useUiStore()
const toast = computed(() => ui.toast)

const type = computed(() => toast.value.type || 'info')

// Position: top-right on desktop, bottom-center (above bottom nav) on mobile
const positionClass = computed(() =>
  [
    'right-4',
    'top-[calc(env(safe-area-inset-top)+1rem)]',
    'sm:top-[calc(env(safe-area-inset-top)+1rem)]',
    // On small screens, move closer to bottom center so it feels app-like,
    // but keep it above cashier bottom nav (~4rem) + safe-area.
    'max-sm:left-1/2 max-sm:-translate-x-1/2',
    'max-sm:right-auto',
    'max-sm:top-auto',
    'max-sm:bottom-[calc(env(safe-area-inset-bottom)+5rem)]',
  ].join(' ')
)

const icon = computed(() => {
  switch (type.value) {
    case 'success':
      return '✅'
    case 'error':
      return '⛔'
    case 'warning':
      return '⚠️'
    default:
      return 'ℹ️'
  }
})

const borderClass = computed(() => {
  switch (type.value) {
    case 'success':
      return 'border-green-200'
    case 'error':
      return 'border-red-200'
    case 'warning':
      return 'border-amber-200'
    default:
      return 'border-gray-200'
  }
})

const iconWrapClass = computed(() => {
  switch (type.value) {
    case 'success':
      return 'bg-green-50 text-green-700'
    case 'error':
      return 'bg-red-50 text-red-700'
    case 'warning':
      return 'bg-amber-50 text-amber-800'
    default:
      return 'bg-gray-100 text-gray-700'
  }
})

const titleClass = computed(() => {
  switch (type.value) {
    case 'success':
      return 'text-green-800'
    case 'error':
      return 'text-red-800'
    case 'warning':
      return 'text-amber-800'
    default:
      return 'text-gray-900'
  }
})
</script>
