<template>
  <div class="min-h-screen bg-gray-50">
    <Topbar @toggleSidebar="toggleSidebar" />

    <div class="flex">
      <Sidebar :open="sidebarOpen" @close="sidebarOpen = false" />

      <main class="flex-1 p-4 md:p-6">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import Sidebar from "../components/Sidebar.vue";
import Topbar from "../components/Topbar.vue";

const sidebarOpen = ref(false);

function toggleSidebar() {
  sidebarOpen.value = !sidebarOpen.value;
}
</script>
