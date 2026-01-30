<template>
  <div class="rounded-xl border border-gray-200 bg-white overflow-hidden">
    <!-- header strip -->
    <div class="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between gap-2">
      <div class="text-[11px] font-extrabold uppercase tracking-wider text-gray-600">
        {{ label }}
      </div>

      <div
        v-if="badge"
        class="rounded-full border border-blue-200 bg-blue-50 px-2 py-1 text-[11px] font-extrabold text-blue-700"
      >
        {{ badge }}
      </div>
    </div>

    <!-- value -->
    <div class="px-4 py-3">
      <div class="text-2xl font-extrabold text-gray-900 leading-tight">
        <slot />
      </div>

      <div v-if="hint" class="mt-1 text-xs text-gray-500">
        {{ hint }}
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  label: { type: String, required: true },
  hint: { type: String, default: "" },
  badge: { type: String, default: "" }
});
</script>
