<template>
  <div class="h-screen w-screen overflow-hidden bg-gray-50">
    <div class="flex h-full flex-col">
      <!-- Content area: reserve space for fixed bottom nav -->
      <main
        class="flex-1 min-h-0 overflow-hidden
               pb-[calc(4rem+env(safe-area-inset-bottom))]"
      >
        <router-view />
      </main>

      <!-- Bottom nav always visible -->
      <BottomNav class="shrink-0" />
    </div>
  </div>
</template>


<script setup>
import { onMounted, onUnmounted } from "vue";
import BottomNav from "../components/cashier/BottomNav.vue";

onMounted(() => {
  document.documentElement.classList.add("overflow-hidden");
  document.body.classList.add("overflow-hidden");
});

onUnmounted(() => {
  document.documentElement.classList.remove("overflow-hidden");
  document.body.classList.remove("overflow-hidden");
});
</script>
