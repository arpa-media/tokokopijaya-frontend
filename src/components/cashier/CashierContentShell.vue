<template>
  <!-- Full height inside CashierLayout main -->
  <section class="flex h-full min-h-0 flex-col overflow-hidden">
    <!-- Optional top strip inside content (not global topbar) -->
    <div v-if="$slots.header" class="shrink-0 border-b bg-white">
      <div class="px-3 py-2">
        <slot name="header" />
      </div>
    </div>

    <!-- Scrollable content area -->
    <div class="flex-1 min-h-0 overflow-auto">
      <slot />
    </div>
  </section>
</template>
