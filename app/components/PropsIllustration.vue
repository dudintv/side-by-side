<script setup lang="ts">
// Illustration for the "Props" topic: props -> component code -> rendered button
const SIZES = { small: 'text-xs px-3 py-1', medium: 'text-base px-5 py-2', large: 'text-xl px-8 py-3' };
const COLORS = { gray: 'bg-zinc-600', blue: 'bg-sky-700', green: 'bg-emerald-700' };

type ButtonProps = { size: keyof typeof SIZES; color: keyof typeof COLORS; disabled: boolean };

const INITIAL: ButtonProps = { size: 'medium', color: 'gray', disabled: false };
const DEMO_STEPS: ButtonProps[] = [
  { size: 'large', color: 'gray', disabled: false },
  { size: 'large', color: 'blue', disabled: false },
  { size: 'large', color: 'blue', disabled: true },
  { size: 'small', color: 'blue', disabled: true },
  { size: 'small', color: 'green', disabled: false },
  INITIAL,
];
const STEP_DURATION = 2200;

const id = useId();

// The same props reach the three rows one after another
const selected = ref<ButtonProps>({ ...INITIAL });
const inCode = ref<ButtonProps>({ ...INITIAL });
const rendered = ref<ButtonProps>({ ...INITIAL });

const toTokens = ({ size, color, disabled }: ButtonProps) => [
  `size="${size}"`,
  `color="${color}"`,
  ...(disabled ? ['disabled'] : []),
];
const tokens = computed(() => toTokens(inCode.value));
const changedTokens = ref<string[]>([]);

const root = useTemplateRef('root');
let prefersReducedMotion = false;
let passId = 0;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const dropDots = (selector: string, duration: number) => {
  root.value?.querySelectorAll(selector).forEach((dot) =>
    dot.animate(
      [
        { transform: 'translateY(0)', opacity: 0 },
        { opacity: 1, offset: 0.25 },
        { opacity: 1, offset: 0.8 },
        { transform: 'translateY(26px)', opacity: 0 },
      ],
      { duration, easing: 'ease-in' }
    )
  );
};

const passProps = async () => {
  const currentPass = ++passId;
  const next = { ...selected.value };

  if (!prefersReducedMotion) {
    dropDots('.dot-in', 280);
    await wait(250);
    if (currentPass !== passId) return;
  }

  const previousTokens = tokens.value;
  changedTokens.value = toTokens(next).filter((token) => !previousTokens.includes(token));
  inCode.value = next;

  if (!prefersReducedMotion) {
    dropDots('.dot-out', 220);
    await wait(190);
    if (currentPass !== passId) return;
  }

  rendered.value = next;
};

// The demo plays once when the illustration becomes visible, and stops as soon as the reader changes a prop
const isPlaying = ref(false);
let demoStep = 0;
let timer: ReturnType<typeof setInterval> | undefined;

const pause = () => {
  clearInterval(timer);
  isPlaying.value = false;
};

const play = () => {
  clearInterval(timer);
  isPlaying.value = true;
  timer = setInterval(() => {
    selected.value = { ...DEMO_STEPS[demoStep]! };
    passProps();

    demoStep = (demoStep + 1) % DEMO_STEPS.length;
    if (demoStep === 0) pause();
  }, STEP_DURATION);
};

const onUserChange = () => {
  pause();
  passProps();
};

onMounted(() => {
  prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion || !root.value) return;

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      if (passId === 0) play();
    },
    { threshold: 0.6 }
  );
  observer.observe(root.value);

  onUnmounted(() => observer.disconnect());
});

onUnmounted(() => {
  pause();
  passId++;
});
</script>

<template>
  <div
    ref="root"
    class="relative flex flex-col items-center max-w-lg mt-8 mb-16"
    role="group"
    aria-label="Interactive illustration: size, color and disabled props together define how the button looks"
  >
    <div class="flex gap-2 min-[360px]:gap-4 xs:gap-10">
      <fieldset class="control">
        <legend class="control-name">size</legend>
        <div class="control-field gap-1">
          <label
            v-for="(_, size) in SIZES"
            :key="size"
            class="option px-1.5 py-1 text-xs rounded-md border border-accented text-muted transition-colors has-checked:bg-amber-300/50 dark:has-checked:bg-amber-700/50 has-checked:border-amber-500 has-checked:text-highlighted"
          >
            <input v-model="selected.size" type="radio" :name="`${id}-size`" :value="size" @change="onUserChange" />
            {{ size }}
          </label>
        </div>
        <div class="wire"><i class="dot dot-in" /></div>
      </fieldset>

      <fieldset class="control">
        <legend class="control-name">color</legend>
        <div class="control-field gap-2">
          <label
            v-for="(background, color) in COLORS"
            :key="color"
            class="option size-5 rounded-full has-checked:outline-2 outline-offset-2 outline-amber-500"
            :class="background"
          >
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
        <div class="wire"><i class="dot dot-in" /></div>
      </fieldset>

      <div class="control">
        <label class="control-name" :for="`${id}-disabled`">disabled</label>
        <div class="control-field">
          <input
            :id="`${id}-disabled`"
            v-model="selected.disabled"
            type="checkbox"
            class="size-4.5 accent-amber-600 cursor-pointer"
            @change="onUserChange"
          />
        </div>
        <div class="wire"><i class="dot dot-in" /></div>
      </div>
    </div>

    <div
      class="w-full h-14 shrink-0 px-2 xs:px-3 flex items-center justify-center font-mono text-[11px] xs:text-xs sm:text-sm rounded-2xl border border-accented bg-elevated/50"
    >
      <!-- Real spaces, not gaps: the code must stay valid when it's copied or read aloud -->
      <div class="text-center">
        &lt;Button<template v-for="token in tokens" :key="token"
          >{{ ' ' }}<span class="rounded" :class="{ 'token-changed': changedTokens.includes(token) }">{{ token }}</span>
        </template>
        /&gt;
      </div>
    </div>

    <div class="wire mt-0!"><i class="dot dot-out" /></div>

    <!-- The button is taken out of the flow, so its size never changes the height of the illustration -->
    <div class="relative w-full h-20 shrink-0" aria-hidden="true">
      <div
        class="absolute top-1/2 left-1/2 -translate-1/2 rounded-lg font-medium text-white transition-all duration-200"
        :class="[SIZES[rendered.size], COLORS[rendered.color], { 'opacity-40': rendered.disabled }]"
      >
        Save
      </div>
    </div>

    <UButton
      :icon="isPlaying ? 'i-lucide-pause' : 'i-lucide-play'"
      :aria-label="isPlaying ? 'Pause the demo' : 'Play the demo'"
      color="neutral"
      variant="ghost"
      size="sm"
      class="absolute right-0 -top-8 xs:top-0 cursor-pointer"
      @click="isPlaying ? pause() : play()"
    />
  </div>
</template>

<style scoped>
@reference '~/assets/css/main.css';

.control {
  @apply flex flex-col items-center min-w-0;
}
.control-name {
  @apply mx-auto mb-1 font-mono text-xs text-muted;
}
.control-field {
  @apply flex items-center h-7;
}

.option {
  @apply relative cursor-pointer has-focus-visible:ring-2 has-focus-visible:ring-primary;

  input {
    @apply absolute inset-0 opacity-0 cursor-pointer;
  }
}

.wire {
  @apply relative w-px h-6.5 mt-1.5 bg-accented;
}
.dot {
  @apply absolute -left-1 -top-1 size-2.25 rounded-full bg-amber-500 opacity-0;
}

.token-changed {
  animation: token-flash 1.2s ease-out;
}
@keyframes token-flash {
  from {
    background-color: --alpha(var(--color-amber-500) / 60%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .token-changed {
    animation: none;
  }
}
</style>
