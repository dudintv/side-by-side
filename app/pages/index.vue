<script setup lang="ts">
import type { ExamplesCollectionItem } from '@nuxt/content';

const { data: home } = await useAsyncData(() => queryCollection('content').path('/').first());

const { data: examples } = await useAsyncData('examples-home', () =>
  queryCollection('examples').where('path', 'LIKE', '/examples/home/%').all()
);

// Same structure as on the topic pages: { [example name]: { [framework flavor]: doc } }
const examplesData = computed(() => {
  const other: Record<string, Record<string, ExamplesCollectionItem>> = {};

  for (const doc of examples.value ?? []) {
    const [name, flavor] = doc.path.split('/').slice(-2) as [string, string];
    other[name] ??= {};
    other[name][flavor] = doc;
  }

  return { other };
});

useSeoMeta({
  title: home.value?.title,
  description: home.value?.description,
});
</script>

<template>
  <div class="overflow-x-auto">
    <ContentRenderer v-if="home" :value="home" :data="examplesData" class="w-full" />
    <div v-else>Home not found</div>
  </div>
</template>
