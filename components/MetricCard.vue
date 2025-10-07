<script setup lang="ts">
import {computed} from 'vue'

const props = defineProps<{ label: string; value: number; currency?: boolean }>()

const formattedValue = computed(() => {
  if (props.currency)
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(props.value)
  return new Intl.NumberFormat().format(props.value)
})
</script>

<template>
  <div class="rounded-lg border border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-900 shadow-sm">
    <div class="flex items-center justify-between mb-2">
      <span class="text-sm text-gray-500 ">{{ label }}</span>
      <slot name="icon"/>
    </div>
    <div class="text-2xl font-bold dark:text-white">{{ formattedValue }}</div>
  </div>
</template>
