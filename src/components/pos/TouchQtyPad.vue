<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
    <div class="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div class="flex items-center justify-between border-b border-gray-200 px-5 py-4">
        <div class="min-w-0">
          <div class="truncate text-sm font-semibold text-gray-900">{{ title }}</div>
          <div class="truncate text-xs text-gray-500">{{ subtitle }}</div>
        </div>
        <button class="rounded-lg p-2 text-gray-600 hover:bg-gray-100" @click="$emit('close')" aria-label="Close">
          ✕
        </button>
      </div>

      <div class="px-5 py-5">
        <div class="mb-4 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
          <div class="text-xs text-gray-500">Qty</div>
          <div class="mt-1 text-3xl font-semibold text-gray-900">{{ qtyDisplay }}</div>
        </div>

        <div class="mb-3 grid grid-cols-3 gap-2">
          <button
            v-for="q in quickQty"
            :key="q"
            class="rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm font-semibold text-gray-900 hover:bg-gray-50 active:scale-[0.99]"
            type="button"
            @click="setQty(q)"
          >
            {{ q }}
          </button>
        </div>

        <div class="grid grid-cols-3 gap-2">
          <button
            v-for="k in keys"
            :key="k"
            type="button"
            class="h-14 rounded-2xl border border-gray-200 bg-white text-lg font-semibold text-gray-900 hover:bg-gray-50 active:scale-[0.99]"
            @click="press(k)"
          >
            {{ k }}
          </button>

          <button
            type="button"
            class="h-14 rounded-2xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 active:scale-[0.99]"
            @click="backspace"
          >
            ⌫
          </button>

          <button
            type="button"
            class="h-14 rounded-2xl border border-red-200 bg-white text-sm font-semibold text-red-700 hover:bg-red-50 active:scale-[0.99]"
            @click="setQty(0)"
          >
            Remove
          </button>

          <button
            type="button"
            class="h-14 rounded-2xl bg-gray-900 text-sm font-semibold text-white hover:bg-gray-800 active:scale-[0.99]"
            @click="apply"
          >
            Apply
          </button>
        </div>

        <p class="mt-3 text-xs text-gray-500">
          Tip: Tap qty item di cart untuk buka keypad ini.
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";

const props = defineProps({
  title: { type: String, default: "Edit Qty" },
  subtitle: { type: String, default: "" },
  modelValue: { type: Number, default: 1 }
});

const emit = defineEmits(["update:modelValue", "apply", "close"]);

const keys = ["1","2","3","4","5","6","7","8","9","0"];
const quickQty = [1, 2, 3, 5, 10, 20];

const local = ref(String(Math.max(0, Math.floor(props.modelValue || 0))));

watch(
  () => props.modelValue,
  (v) => (local.value = String(Math.max(0, Math.floor(v || 0))))
);

const qtyDisplay = computed(() => local.value);

function setQty(n) {
  local.value = String(Math.max(0, Math.floor(Number(n || 0))));
}

function press(k) {
  const cur = local.value === "0" ? "" : local.value;
  const nextStr = (cur + String(k)).slice(0, 3); // qty max 999
  local.value = String(Number(nextStr || "0"));
}

function backspace() {
  const cur = local.value;
  const nextStr = cur.length <= 1 ? "0" : cur.slice(0, -1);
  local.value = String(Number(nextStr));
}

function apply() {
  const q = Math.min(999, Math.max(0, Math.floor(Number(local.value || 0))));
  emit("update:modelValue", q);
  emit("apply", q);
}
</script>
