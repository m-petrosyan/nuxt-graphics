<script setup lang="ts">
import {computed} from 'vue'
import {useColorMode} from '#imports'
import {Line} from 'vue-chartjs'
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler)

const props = defineProps<{ categories: string[]; series: { name: string; data: number[] }[] }>()

const palette = ['#6366F1', '#8B5CF6', '#0EA5E9']

const data = computed(() => ({
  labels: props.categories,
  datasets: props.series.map((s, i) => ({
    label: s.name,
    data: s.data,
    borderColor: palette[i % palette.length],
    backgroundColor: palette[i % palette.length] + '33',
    tension: 0.35,
    borderWidth: 2,
    fill: true,
    pointRadius: 2
  }))
}))

const options = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {display: true, position: 'top', labels: {color: getTextColor()}},
    tooltip: {enabled: false, external: (ctx: any) => customTooltip(ctx)}
  },
  scales: {
    x: {
      ticks: {color: getTextColor(), maxRotation: 45, minRotation: 0},
      grid: {color: getGridColor()}
    },
    y: {
      ticks: {color: getTextColor()},
      grid: {color: getGridColor()}
    }
  },
  animation: {duration: 600, easing: 'easeOutQuart'}
}))

const mode = useColorMode()

function isDark(): boolean {
  return mode.value === 'dark'
}

function getTextColor(): string {
  return isDark() ? '#F3F4F6' : '#111827'
}

function getGridColor(): string {
  return isDark() ? '#374151' : '#E5E7EB'
}

function customTooltip(ctx: any) {
  if (typeof window === 'undefined') return
  const doc = document
  let tooltipEl = doc.getElementById('chartjs-tooltip') as HTMLDivElement | null
  if (!tooltipEl) {
    tooltipEl = doc.createElement('div')
    tooltipEl.id = 'chartjs-tooltip'
    tooltipEl.style.cssText = 'position:fixed;pointer-events:none;transform:translate(-50%, -100%);padding:8px 10px;border-radius:6px;background:rgba(17,24,39,0.92);color:#fff;z-index:1000;max-width:90vw;overflow-wrap:anywhere;word-break:break-word;white-space:normal;box-sizing:border-box;'
    doc.body.appendChild(tooltipEl)
  }

  const {chart, tooltip} = ctx
  if (tooltip.opacity === 0) {
    tooltipEl.style.opacity = '0'
    return
  }

  const label = tooltip.dataPoints?.[0]?.dataset?.label
  const value = tooltip.dataPoints?.[0]?.formattedValue
  const rawDate = tooltip.dataPoints?.[0]?.label
  const date = typeof rawDate === 'string' ? rawDate : String(rawDate)
  tooltipEl.innerHTML = `<div>${date}</div><b>${label}:</b> ${value}`

  const rect = chart.canvas.getBoundingClientRect()
  const desiredLeft = rect.left + tooltip.caretX
  const desiredTop = rect.top + tooltip.caretY

  tooltipEl.style.opacity = '1'
  const margin = 8
  const vw = window.innerWidth
  const vh = window.innerHeight
  const ttWidth = tooltipEl.offsetWidth || 0
  const ttHeight = tooltipEl.offsetHeight || 0

  const minLeft = margin + ttWidth / 2
  const maxLeft = vw - margin - ttWidth / 2
  const clampedLeft = Math.min(Math.max(desiredLeft, minLeft), Math.max(minLeft, maxLeft))

  const minTop = margin + ttHeight
  const maxTop = vh - margin
  const clampedTop = Math.min(Math.max(desiredTop, minTop), maxTop)

  tooltipEl.style.left = clampedLeft + 'px'
  tooltipEl.style.top = clampedTop + 'px'
}
</script>

<template>
  <div>
    <Line :data="data" :options="options" height="320"/>
  </div>
</template>

