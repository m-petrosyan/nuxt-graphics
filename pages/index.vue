<script setup lang="ts">
import {storeToRefs} from 'pinia'
import {useColorMode} from '#imports'
import {useDashboardStore} from '@/stores/dashboard'
import {Moon, Sunny} from "@element-plus/icons-vue";

const store = useDashboardStore()
const {metrics, points} = storeToRefs(store)

const mode = useColorMode()
const isDark = computed({
  get: () => mode.value === 'dark',
  set: (v: boolean) => (mode.preference = v ? 'dark' : 'light')
})

function toggleTheme() {
  isDark.value = !isDark.value
}

onMounted(() => {
  store.fetchData()
})

function onPreset(preset: any) {
  store.setPreset(preset)
  store.fetchData()
}

function onRange([start, end]: [string, string]) {
  store.setCustomRange(start, end)
  store.fetchData()
}

const {data} = await useFetch('/api/mockGenerator')
console.log(data.value)

const dates = computed(() => store.dates)
const series = computed(() => store.categorySeries)

const cards = computed(() => [
  {key: 'revenue', label: 'Общий доход', value: metrics.value?.revenue ?? 0, currency: true},
  {key: 'orders', label: 'Количество заказов', value: metrics.value?.orders ?? 0},
  {key: 'aov', label: 'Средний чек', value: metrics.value?.avgOrderValue ?? 0, currency: true},
  {key: 'users', label: 'Уникальные пользователи', value: metrics.value?.uniqueUsers ?? 0}
])
</script>

<template>
  <div class="grid gap-3 p-3 lg:p-5">
    <div class="flex items-center justify-between gap-3 flex-wrap">
      <DateRangePicker @preset="onPreset" @range="onRange"/>
      <button
          class="inline-flex items-center justify-center w-9 h-9 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
          @click="toggleTheme"
          :title="isDark ? 'Light mode' : 'Dark mode'"
          aria-label="Toggle color mode"
      >
        <Sunny v-if="isDark" class="w-5 h-5"/>
        <Moon v-else class="w-5 h-5"/>
      </button>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-1">
      <MetricCard v-for="card in cards" :key="card.key" :label="card.label" :value="card.value"
                  :currency="card.currency"/>
    </div>

    <div class="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
      <div class="border-b border-gray-200 dark:border-gray-700 p-3 font-semibold">Динамика продаж</div>
      <div class="p-3">
        <SalesLineChart :categories="dates" :series="series"/>
      </div>
    </div>
    
    <MockDataTable :data/>
  </div>
</template>

