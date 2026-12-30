<script setup lang="ts">
// Illustration for the "Slots" topic: the parent chooses the content, the Card keeps its own frame and title
const CONTENTS = { text: 'Hello!', button: '<Button />', image: '<Image />', nothing: '' };

type Content = keyof typeof CONTENTS;

const DEMO_STEPS: Content[] = ['button', 'image', 'nothing', 'text'];

const id = useId();

// The same content reaches the three rows one after another
const selected = ref<Content>('text');
const inCode = ref<Content>('text');
const rendered = ref<Content>('text');
const hasChanged = ref(false);

const root = useTemplateRef('root');
const { isPlaying, play, pause, startPass } = useIllustration(root, DEMO_STEPS.length, (index) => {
  selected.value = DEMO_STEPS[index]!;
  passContent();
});

const passContent = async () => {
  const dropDots = startPass();
  const next = selected.value;
  const isPassed = next !== 'nothing';

  if (isPassed && !(await dropDots('.dot-in', 280))) return;

  hasChanged.value = true;
  inCode.value = next;

  if (isPassed && !(await dropDots('.dot-out', 220))) return;

  rendered.value = next;
};

const onUserChange = () => {
  pause();
  passContent();
};
</script>

<template>
  <div
    ref="root"
    class="illustration"
    role="group"
    aria-label="Interactive illustration: the parent decides what goes into the slot of the card; without content the card shows its fallback"
  >
    <fieldset class="control">
      <legend class="control-name">content</legend>
      <div class="control-field gap-1">
        <label v-for="(_, content) in CONTENTS" :key="content" class="option option-text">
          <input v-model="selected" type="radio" :name="`${id}-content`" :value="content" @change="onUserChange" />
          {{ content }}
        </label>
      </div>
      <div class="wire"><i class="dot dot-in" /></div>
    </fieldset>

    <div class="code-row">
      <div v-if="inCode === 'nothing'">&lt;Card /&gt;</div>
      <div v-else>
        &lt;Card&gt;<span :key="inCode" class="rounded" :class="{ 'content-changed': hasChanged }">{{
          CONTENTS[inCode]
        }}</span
        >&lt;/Card&gt;
      </div>
    </div>

    <div class="wire mt-0!"><i class="dot dot-out" /></div>

    <div
      class="flex flex-col gap-2 w-52 h-30 shrink-0 mt-1.5 p-2.5 rounded-xl border border-accented bg-elevated/50"
      aria-hidden="true"
    >
      <div class="text-xs font-medium text-muted">Card title</div>
      <!-- Amber marks the content passed by the parent, gray is the fallback of the card itself -->
      <div
        class="grow flex items-center justify-center rounded-lg border border-dashed transition-colors"
        :class="rendered === 'nothing' ? 'border-accented' : 'border-amber-500'"
      >
        <div :key="rendered" :class="{ 'content-dropped': hasChanged }">
          <div v-if="rendered === 'text'" class="text-highlighted">Hello!</div>
          <div v-else-if="rendered === 'button'" class="px-4 py-1 rounded-lg bg-sky-700 text-sm font-medium text-white">
            Save
          </div>
          <UIcon v-else-if="rendered === 'image'" name="i-lucide-image" class="block size-7 text-highlighted" />
          <div v-else class="text-sm text-muted">No content yet</div>
        </div>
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
.content-changed {
  animation: illustration-flash 1.2s ease-out;
}

.content-dropped {
  animation: drop 0.2s ease-out;
}
@keyframes drop {
  from {
    transform: translateY(-10px);
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .content-changed,
  .content-dropped {
    animation: none;
  }
}
</style>
