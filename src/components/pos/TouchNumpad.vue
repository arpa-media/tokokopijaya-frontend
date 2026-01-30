<template>
  <div class="rounded-2xl border border-gray-200 bg-white shadow-sm">
    <div class="flex items-center justify-between border-b border-gray-200 px-4 py-3">
      <div class="text-sm font-semibold text-gray-900">{{ title }}</div>
      <button
        v-if="showClear"
        type="button"
        class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
        @click="$emit('clear')"
        :disabled="disabled"
      >
        Clear
      </button>
    </div>

    <div class="p-4">
      <!-- display -->
      <div class="mb-4 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
        <div class="text-xs text-gray-500">{{ subtitle }}</div>
        <div class="mt-1 text-2xl font-semibold text-gray-900">
          Rp {{ formatMoney(modelValue) }}
        </div>
      </div>

      <!-- quick buttons -->
      <div v-if="quick.length" class="mb-4 grid grid-cols-3 gap-2">
        <button
          v-for="q in quick"
          :key="q"
          type="button"
          class="rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm font-semibold text-gray-900 hover:bg-gray-50 active:scale-[0.99] disabled:opacity-60"
          @click="setValue(q)"
          :disabled="disabled"
        >
          Rp {{ formatMoney(q) }}
        </button>
      </div>

      <!-- keypad -->
      <div class="grid grid-cols-3 gap-2">
        <button
          v-for="k in keys"
          :key="k"
          type="button"
          class="h-14 rounded-2xl border border-gray-200 bg-white text-lg font-semibold text-gray-900 hover:bg-gray-50 active:scale-[0.99] disabled:opacity-60"
          @click="press(k)"
          :disabled="disabled"
        >
          {{ k }}
        </button>

        <button
          type="button"
          class="h-14 rounded-2xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 active:scale-[0.99] disabled:opacity-60"
          @click="backspace"
          :disabled="disabled"
        >
          ⌫
        </button>

        <button
          type="button"
          class="h-14 rounded-2xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 active:scale-[0.99] disabled:opacity-60"
          @click="append000"
          :disabled="disabled"
        >
          +000
        </button>

        <button
          type="button"
          class="h-14 rounded-2xl bg-gray-900 text-sm font-semibold text-white hover:bg-gray-800 active:scale-[0.99] disabled:opacity-60"
          @click="$emit('done')"
          :disabled="disabled"
        >
          Done
        </button>
      </div>

      <p v-if="hint" class="mt-3 text-xs text-gray-500">{{ hint }}</p>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  title: { type: String, default: "Payment" },
  subtitle: { type: String, default: "Paid amount" },
  hint: { type: String, default: "" },
  modelValue: { type: Number, default: 0 },
  disabled: { type: Boolean, default: false },
  quick: { type: Array, default: () => [] },
  showClear: { type: Boolean, default: true }
});

const emit = defineEmits(["update:modelValue", "clear", "done"]);

const keys = computed(() => ["1","2","3","4","5","6","7","8","9","0","00"]);

function formatMoney(n) {
  return Number(n || 0).toLocaleString("id-ID");
}

function setValue(v) {
  emit("update:modelValue", Number(v || 0));
}

function press(k) {
  const current = String(Math.max(0, Math.floor(Number(props.modelValue || 0))));
  let nextStr = current === "0" ? "" : current;

  if (k === "00") nextStr = nextStr + "00";
  else nextStr = nextStr + String(k);

  // hard cap
  const next = Math.min(9_999_999_999, Number(nextStr || "0"));
  emit("update:modelValue", next);
}

function backspace() {
  const current = String(Math.max(0, Math.floor(Number(props.modelValue || 0))));
  const nextStr = current.length <= 1 ? "0" : current.slice(0, -1);
  emit("update:modelValue", Number(nextStr));
}

function append000() {
  const current = Math.max(0, Math.floor(Number(props.modelValue || 0)));
  const next = Math.min(9_999_999_999, current * 1000);
  emit("update:modelValue", next);
}
</script>
