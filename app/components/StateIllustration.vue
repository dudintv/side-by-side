<script setup lang="ts">
// Illustration for the "Local state" topic: two instances of one component, each with its own count
const DEMO_STEPS = [0, 0, 1, 0, 1, 'reset'] as const;

const counts = ref([0, 0]);
const pressed = ref<number | null>(null);

const root = useTemplateRef('root');
const { isPlaying, play, pause, startPass } = useIllustration(root, DEMO_STEPS.length, (index) => {
  const step = DEMO_STEPS[index]!;

  if (step === 'reset') {
    counts.value = [0, 0];
    return;
  }

  pressed.value = step;
  setTimeout(() => (pressed.value = null), 150);
  increment(step);
});

const increment = (instance: number) => {
  counts.value[instance]!++;
};

const onUserClick = (instance: number) => {
  startPass(); // The reader took over, so the demo must not start by itself
  pause();
  increment(instance);
};
</script>

<template>
  <div
    ref="root"
    class="illustration"
    role="group"
    aria-label="Interactive illustration: the same Counter component is used twice, and each instance keeps its own count"
  >
    <div class="code-row px-0!">
      <div class="grid grid-cols-2 w-full text-center">
        <span v-for="(_, instance) in counts" :key="instance">&lt;Counter /&gt;</span>
      </div>
    </div>

    <div class="grid grid-cols-2 w-full">
      <div v-for="(count, instance) in counts" :key="instance" class="flex flex-col items-center">
        <div class="wire mt-0!" />

        <div class="w-34 xs:w-40 p-2.5 rounded-xl border border-accented bg-elevated/50">
          <div class="mb-2 text-xs font-medium text-muted">Counter</div>
          <!-- Amber marks the state -->
          <div
            class="relative flex items-center justify-center h-9 rounded-lg border border-dashed border-amber-500 font-mono text-sm"
          >
            <div v-if="count" :key="count" class="flash absolute inset-0 rounded-lg" />
            <span class="relative">count = {{ count }}</span>
          </div>
          <button
            type="button"
            class="w-full h-9 mt-1.5 rounded-lg bg-sky-700 hover:bg-sky-800 active:scale-95 font-medium text-white transition cursor-pointer focus-visible:outline-2 outline-offset-2 outline-primary"
            :class="{ 'scale-95': pressed === instance }"
            :aria-label="`Add 1 to counter ${instance + 1}`"
            @click="onUserClick(instance)"
          >
            +1
          </button>
        </div>
      </div>
    </div>

    <UButton
      :icon="isPlaying ? 'i-lucide-pause' : 'i-lucide-play'"
      :aria-label="isPlaying ? 'Pause the demo' : 'Play the demo'"
      color="neutral"
      variant="ghost"
      size="sm"
      class="illustration-toggle -top-8!"
      @click="isPlaying ? pause() : play()"
    />
  </div>
</template>

<style scoped>
.flash {
  animation: illustration-flash 1.2s ease-out;
}
@media (prefers-reduced-motion: reduce) {
  .flash {
    animation: none;
  }
}
</style>
