<script setup lang="ts">
import {ref, watch} from 'vue'
import moment from 'moment'
import type {PeriodPreset} from '@/stores/dashboard'

const emit = defineEmits<{ (e: 'preset', val: PeriodPreset): void; (e: 'range', val: [string, string]): void }>()

const options = [
  {label: 'Сегодня', value: 'today'},
  {label: 'Неделя', value: 'week'},
  {label: 'Месяц', value: 'month'},
  {label: 'Диапазон', value: 'custom'}
]

const selected = ref<PeriodPreset>('week')
const range = ref<[Date, Date] | null>(null)

watch(selected, (val) => {
  emit('preset', val)
  if (val !== 'custom') {
    range.value = null
  }
})

watch(range, (val) => {
  if (!val || !val[0] || !val[1]) return
  const [start, end] = val
  const s = moment(start).format('YYYY-MM-DD')
  const e = moment(end).format('YYYY-MM-DD')
  emit('range', [s, e])
})
</script>

<template>
  <div class="flex items-center gap-4 date-filters">
    <el-segmented v-model="selected" :options="options"/>
    <client-only>
      <el-date-picker
          v-if="selected === 'custom'"
          v-model="range"
          type="daterange"
          range-separator="-"
          start-placeholder="Начальная дата"
          end-placeholder="Конечная дата"
      />
    </client-only>
  </div>
</template>