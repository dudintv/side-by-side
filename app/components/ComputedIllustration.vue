<script setup lang="ts">
// Illustration for the "Computed" topic: total depends on price and quantity, but not on color
const PRICES = [10, 20, 50];
const QUANTITIES = [1, 2, 3];
const COLORS = { gray: 'bg-zinc-600', blue: 'bg-sky-700', green: 'bg-emerald-700' };

type State = { price: number; quantity: number; color: keyof typeof COLORS };

const INITIAL: State = { price: 20, quantity: 1, color: 'gray' };
const DEMO_STEPS: State[] = [
  { price: 20, quantity: 2, color: 'gray' },
  { price: 20, quantity: 3, color: 'gray' },
  { price: 20, quantity: 3, color: 'blue' },
  { price: 20, quantity: 3, color: 'green' },
  { price: 50, quantity: 3, color: 'green' },
  { price: 50, quantity: 3, color: 'gray' },
  INITIAL,
];

const id = useId();

// The same values reach the three rows one after another
const selected = ref<State>({ ...INITIAL });
const inFormula = ref({ price: INITIAL.price, quantity: INITIAL.quantity });
const rendered = ref({ total: INITIAL.price * INITIAL.quantity, color: INITIAL.color });

const status = ref<'calculated' | 'recalculated' | 'cached, not recalculated'>('calculated');
const recalculations = ref(0);

const root = useTemplateRef('root');
const { isPlaying, play, pause, startPass } = useIllustration(root, DEMO_STEPS.length, (index) => {
  selected.value = { ...DEMO_STEPS[index]! };
  passValues();
});

const passValues = async () => {
  const dropDots = startPass();
  const { price, quantity, color } = selected.value;

  const changedDots = [
    ...(price !== inFormula.value.price ? ['.dot-price'] : []),
    ...(quantity !== inFormula.value.quantity ? ['.dot-quantity'] : []),
  ];

  if (changedDots.length) {
    if (!(await dropDots(changedDots.join(), 280))) return;

    inFormula.value = { price, quantity };
    status.value = 'recalculated';
    recalculations.value++;

    if (!(await dropDots('.dot-out', 220))) return;
  } else {
    status.value = 'cached, not recalculated';
  }

  rendered.value = { total: inFormula.value.price * inFormula.value.quantity, color };
};

const onUserChange = () => {
  pause();
  passValues();
};
</script>

<template>
  <div
    ref="root"
    class="illustration"
    role="group"
    aria-label="Interactive illustration: total is recalculated when price or quantity changes, and reused when only the color changes"
  >
    <div class="controls">
      <fieldset class="control">
        <legend class="control-name">price</legend>
        <div class="control-field gap-1">
          <label v-for="price in PRICES" :key="price" class="option option-text">
            <input v-model="selected.price" type="radio" :name="`${id}-price`" :value="price" @change="onUserChange" />
            {{ price }}
          </label>
        </div>
        <div class="wire"><i class="dot dot-price" /></div>
      </fieldset>

      <fieldset class="control">
        <legend class="control-name">quantity</legend>
        <div class="control-field gap-1">
          <label v-for="quantity in QUANTITIES" :key="quantity" class="option option-text">
            <input
              v-model="selected.quantity"
              type="radio"
              :name="`${id}-quantity`"
              :value="quantity"
              @change="onUserChange"
            />
            {{ quantity }}
          </label>
        </div>
        <div class="wire"><i class="dot dot-quantity" /></div>
      </fieldset>

      <!-- No wire: the formula doesn't depend on the color -->
      <fieldset class="control">
        <legend class="control-name">color</legend>
        <div class="control-field gap-2">
          <label v-for="(background, color) in COLORS" :key="color" class="option option-color" :class="background">
            <input
              v-model="selected.color"
              type="radio"
              :name="`${id}-color`"
              :value="color"
              :aria-label="color"
              @change="onUserChange"
            />
          </label>
        </div>
      </fieldset>
    </div>

    <div class="code-row">
      <div v-if="recalculations" :key="recalculations" class="flash absolute inset-0 rounded-2xl" />
      <div class="relative">total = price * quantity</div>
      <div
        class="relative font-sans text-xs"
        :class="status === 'recalculated' ? 'text-amber-700 dark:text-amber-400' : 'text-muted'"
      >
        {{ status }}
      </div>
    </div>

    <div class="wire mt-0!"><i class="dot dot-out" /></div>

    <div class="flex items-center h-20 shrink-0">
      <div
        class="min-w-24 px-4 py-2 rounded-lg text-center text-xl font-medium text-white transition-colors duration-200"
        :class="COLORS[rendered.color]"
      >
        ${{ rendered.total }}
      </div>
    </div>

    <UButton
      :icon="isPlaying ? 'i-lucide-pause' : 'i-lucide-play'"
      :aria-label="isPlaying ? 'Pause the demo' : 'Play the demo'"
      color="neutral"
      variant="ghost"
      size="sm"
      class="illustration-toggle"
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
