import {defineStore} from 'pinia';
import {ref} from 'vue';

export type PeriodPreset = 'today' | 'week' | 'month' | 'custom';

export interface DashboardPoint {
    category: string;
    amount: number;
    date: string;
}

export interface User {
    id: number;
    name: string;
}

export interface RawDashboardData {
    date: string;
    amount: number;
    category: string;
    user?: User;
}

export interface DashboardMetrics {
    revenue: number;
    orders: number;
    avgOrderValue: number;
    uniqueUsers: number;
}

export const useDashboardStore = defineStore('dashboard', () => {
    const preset = ref<PeriodPreset>('week');
    const start = ref<string | null>(null);
    const end = ref<string | null>(null);
    const loading = ref(false);
    const rawData = ref<RawDashboardData[]>([]);

    function setPreset(newPreset: PeriodPreset) {
        preset.value = newPreset;
        if (newPreset !== 'custom') {
            start.value = null;
            end.value = null;
        }
    }

    function setCustomRange(s: string, e: string) {
        preset.value = 'custom';
        start.value = s;
        end.value = e;
    }

    async function fetchData() {
        loading.value = true;
        try {
            rawData.value = await $fetch('/api/mockGenerator');
        } catch (err) {
            console.error('Ошибка загрузки dashboard данных:', err);
        } finally {
            loading.value = false;
        }
    }

    return {
        preset,
        start,
        end,
        loading,
        rawData,
        setPreset,
        setCustomRange,
        fetchData
    };
});