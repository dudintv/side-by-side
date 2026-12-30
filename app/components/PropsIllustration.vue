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
const { isPlaying, play, pause, startPass } = useIllustration(root, DEMO_STEPS.length, (index) => {
  selected.value = { ...DEMO_STEPS[index]! };
  passProps();
});

const passProps = async () => {
  const dropDots = startPass();
  const next = { ...selected.value };

  if (!(await dropDots('.dot-in', 280))) return;

  const previousTokens = tokens.value;
  changedTokens.value = toTokens(next).filter((token) => !previousTokens.includes(token));
  inCode.value = next;

  if (!(await dropDots('.dot-out', 220))) return;

  rendered.value = next;
};

const onUserChange = () => {
  pause();
  passProps();
};
</script>

<template>
  <div
    ref="root"
    class="illustration"
    role="group"
    aria-label="Interactive illustration: size, color and disabled props together define how the button looks"
  >
    <div class="controls">
      <fieldset class="control">
        <legend class="control-name">size</legend>
        <div class="control-field gap-1">
          <label v-for="(_, size) in SIZES" :key="size" class="option option-text">
            <input v-model="selected.size" type="radio" :name="`${id}-size`" :value="size" @change="onUserChange" />
            {{ size }}
          </label>
        </div>
        <div class="wire"><i class="dot dot-in" /></div>
      </fieldset>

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

    <div class="code-row">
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
      class="illustration-toggle"
      @click="isPlaying ? pause() : play()"
    />
  </div>
</template>

<style scoped>
.token-changed {
  animation: illustration-flash 1.2s ease-out;
}
@media (prefers-reduced-motion: reduce) {
  .token-changed {
    animation: none;
  }
}
</style>
