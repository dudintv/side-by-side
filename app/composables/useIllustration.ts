import type { ShallowRef } from 'vue';

const STEP_DURATION = 2200;

/**
 * Shared behavior of the interactive topic illustrations.
 * The demo applies its steps once when the illustration becomes visible, until the reader takes over.
 */
export default function useIllustration(
  root: Readonly<ShallowRef<HTMLElement | null>>,
  stepsAmount: number,
  applyStep: (index: number) => void
) {
  const isPlaying = ref(false);
  let prefersReducedMotion = false;
  let nextStep = 0;
  let passId = 0;
  let timer: ReturnType<typeof setInterval> | undefined;

  const pause = () => {
    clearInterval(timer);
    isPlaying.value = false;
  };

  const play = () => {
    clearInterval(timer);
    isPlaying.value = true;
    timer = setInterval(() => {
      applyStep(nextStep);
      nextStep = (nextStep + 1) % stepsAmount;
      if (nextStep === 0) pause();
    }, STEP_DURATION);
  };

  /**
   * Start a new pass of values through the illustration; it cancels the previous one.
   * The returned function moves the dots down their wires. It resolves to false if the pass has been cancelled.
   */
  const startPass = () => {
    const currentPass = ++passId;

    return async (dotsSelector: string, duration: number) => {
      if (prefersReducedMotion) return true;

      root.value?.querySelectorAll(dotsSelector).forEach((dot) =>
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
      // Finish slightly earlier than the dots, so the next row reacts right when they arrive
      await new Promise((resolve) => setTimeout(resolve, duration - 30));

      return currentPass === passId;
    };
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

  return { isPlaying, play, pause, startPass };
}
