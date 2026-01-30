<template>
  <div class="rounded-2xl border bg-white p-3">
    <div class="text-sm text-gray-600">Amount paid</div>
    <div class="mt-1 text-2xl font-extrabold">Rp {{ display }}</div>

    <div class="grid grid-cols-3 gap-2 mt-3">
      <button v-for="n in keys" :key="n" class="h-14 rounded-2xl border text-xl font-extrabold active:scale-[0.99]" @click="press(n)">
        {{ n }}
      </button>

      <button class="h-14 rounded-2xl border text-lg font-extrabold active:scale-[0.99]" @click="backspace()">⌫</button>
      <button class="h-14 rounded-2xl border text-lg font-extrabold active:scale-[0.99]" @click="press(0)">0</button>
      <button class="h-14 rounded-2xl border text-lg font-extrabold active:scale-[0.99]" @click="clearAll()">C</button>
    </div>

    <div class="grid grid-cols-2 gap-2 mt-3">
      <button class="h-12 rounded-2xl border font-extrabold active:scale-[0.99]" @click="quick(50000)">+50k</button>
      <button class="h-12 rounded-2xl border font-extrabold active:scale-[0.99]" @click="quick(100000)">+100k</button>
      <button class="h-12 rounded-2xl border font-extrabold active:scale-[0.99]" @click="setExact()">Exact</button>
      <button class="h-12 rounded-2xl border font-extrabold active:scale-[0.99]" @click="setRounded()">Round Up</button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { formatRp } from '@/stores/cartStore'

const props = defineProps({
  modelValue: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
})
const emit = defineEmits(['update:modelValue'])

const keys = [1,2,3,4,5,6,7,8,9]
const display = computed(() => formatRp(props.modelValue || 0))

function set(v) {
  emit('update:modelValue', Math.max(0, v))
}

function press(n) {
  const current = String(props.modelValue || 0)
  const next = current === '0' ? String(n) : current + String(n)
  set(parseInt(next, 10))
}

function backspace() {
  const current = String(props.modelValue || 0)
  const next = current.length <= 1 ? '0' : current.slice(0, -1)
  set(parseInt(next, 10))
}

function clearAll() {
  set(0)
}

function quick(add) {
  set((props.modelValue || 0) + add)
}

function setExact() {
  set(props.total || 0)
}

function setRounded() {
  const t = props.total || 0
  const rounded = Math.ceil(t / 1000) * 1000
  set(rounded)
}
</script>
