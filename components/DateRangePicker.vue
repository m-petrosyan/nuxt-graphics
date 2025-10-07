<script setup lang="ts">
import {ref} from 'vue'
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

function onPresetChange(val: PeriodPreset) {
  console.log(val)
  emit('preset', val)
}

function onRangeChange(val: [Date, Date] | null) {
  if (!val) return
  const [start, end] = val


  const s = moment(start).format('YYYY-MM-DD')
  const e = moment(end).format('YYYY-MM-DD')
  console.log(s, e)
  emit('range', [s, e])
}
</script>

<template>
  <div class="flex items-center gap-4 date-filters">
    <el-segmented v-model="selected" :options="options" @change="onPresetChange"/>
    <client-only>
      <el-date-picker
          v-if="selected === 'custom'"
          v-model="range"
          type="daterange"
          range-separator="-"
          start-placeholder="Начальная дата"
          end-placeholder="Конечная дата"
          @change="onRangeChange"
      />
    </client-only>
  </div>
</template>

