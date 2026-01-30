import { computed, onMounted, onUnmounted, ref, unref } from "vue";

/**
 * Live clock composable.
 * - Timezone: Asia/Jakarta (default)
 * - Updates every 1 second
 */
export function useLiveClock(options = {}) {
  const timeZone = computed(() => unref(options.timeZone) || "Asia/Jakarta");

  const now = ref(new Date());
  let timer = null;

  const timeFormatter = computed(() => new Intl.DateTimeFormat("id-ID", {
    timeZone: timeZone.value,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }));

  // Short, readable date (no seconds)
  const dateFormatter = computed(() => new Intl.DateTimeFormat("id-ID", {
    timeZone: timeZone.value,
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }));

  const timeText = computed(() => timeFormatter.value.format(now.value));
  const dateText = computed(() => dateFormatter.value.format(now.value));
  const dateTimeText = computed(() => `${dateText.value} • ${timeText.value}`);

  function tick() {
    now.value = new Date();
  }

  onMounted(() => {
    tick();
    timer = window.setInterval(tick, 1000);
  });

  onUnmounted(() => {
    if (timer) window.clearInterval(timer);
    timer = null;
  });

  return {
    now,
    timeText,
    dateText,
    dateTimeText,
    timeZone,
  };
}
