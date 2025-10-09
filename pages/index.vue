<script setup lang="ts">
import {storeToRefs} from 'pinia'
import {useColorMode} from '#imports'
import {useDashboardStore, type PeriodPreset, type RawDashboardData} from '@/stores/dashboard'
import {Moon, Sunny} from "@element-plus/icons-vue"
import moment from 'moment'

const store = useDashboardStore()
const {rawData, preset, start, end} = storeToRefs(store)

const mode = useColorMode()
const isDark = computed({
  get: () => mode.value === 'dark',
  set: (v: boolean) => (mode.preference = v ? 'dark' : 'light')
})

function toggleTheme() {
  isDark.value = !isDark.value
}

function getRange() {
  const today = moment().startOf('day')
  let rangeStart: moment.Moment
  let rangeEnd: moment.Moment

  switch (preset.value) {
    case 'today':
      rangeStart = today.clone()
      rangeEnd = today.clone().endOf('day')
      break
    case 'week':
      rangeStart = today.clone().subtract(6, 'days')
      rangeEnd = today.clone().endOf('day')
      break
    case 'month':
      rangeStart = today.clone().subtract(30, 'days')
      rangeEnd = today.clone().endOf('day')
      break
    case 'custom':
      rangeStart = start.value ? moment(start.value).startOf('day') : today.clone().subtract(6, 'days')
      rangeEnd = end.value ? moment(end.value).endOf('day') : today.clone().endOf('day')
      break
    default:
      rangeStart = today.clone().subtract(6, 'days')
      rangeEnd = today.clone().endOf('day')
  }

  if (rangeEnd.isAfter(today.clone().endOf('day'))) {
    rangeEnd = today.clone().endOf('day')
  }

  return {start: rangeStart, end: rangeEnd}
}

function filterData(data: RawDashboardData[]) {
  if (preset.value === 'custom' && (!start.value || !end.value)) {
    return []
  }
  const {start: rangeStart, end: rangeEnd} = getRange()
  return data.filter(item => {
    const date = moment(item.date)
    return date.isSameOrAfter(rangeStart) && date.isSameOrBefore(rangeEnd)
  })
}

const filteredData = computed(() => filterData(rawData.value))

const dates = computed(() => {
  return [...new Set(filteredData.value.map(p => p.date))].sort()
})

const categorySeries = computed(() => {
  const categories = Array.from(new Set(filteredData.value.map(p => p.category)))
  return categories.map(name => ({
    name,
    data: dates.value.map(date =>
        filteredData.value
            .filter(p => p.category === name && p.date === date)
            .reduce((sum, p) => sum + p.amount, 0)
    )
  }))
})

const metrics = computed(() => {
  const filtered = filteredData.value
  const allUserIds = filtered.map(d => d.user?.id).filter(id => id !== undefined)
  const uniqueUsers = new Set(allUserIds).size
  const revenue = filtered.reduce((sum, d) => sum + d.amount, 0)
  const orders = filtered.length
  const avgOrderValue = orders ? Math.round(revenue / orders) : 0

  return {revenue, orders, avgOrderValue, uniqueUsers}
})

const cards = computed(() => [
  {key: 'revenue', label: 'Общий доход', value: metrics.value.revenue, currency: true},
  {key: 'orders', label: 'Количество заказов', value: metrics.value.orders},
  {key: 'aov', label: 'Средний чек', value: metrics.value.avgOrderValue, currency: true},
  {key: 'users', label: 'Уникальные пользователи', value: metrics.value.uniqueUsers}
])

onMounted(() => {
  store.fetchData()
})

function onPreset(newPreset: PeriodPreset) {
  store.setPreset(newPreset)
}

function onRange([s, e]: [string, string]) {
  store.setCustomRange(s, e)
}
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
        <SalesLineChart :categories="dates" :series="categorySeries"/>
      </div>
    </div>

    <MockDataTable :data="rawData"/>
  </div>
</template>