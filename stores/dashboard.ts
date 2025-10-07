import {defineStore} from 'pinia';
import {computed, ref} from 'vue';
import moment from 'moment'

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
    users?: User[];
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
    const points = ref<DashboardPoint[]>([]);
    const metrics = ref<DashboardMetrics | null>(null);

    const dates = computed(() =>
        [...new Set(points.value.map(p => p.date))].sort()
    );

    const categorySeries = computed(() => {
        const categories = Array.from(new Set(points.value.map(p => p.category)));
        return categories.map(name => ({
            name,
            data: dates.value.map(date =>
                points.value
                    .filter(p => p.category === name && p.date === date)
                    .reduce((sum, p) => sum + p.amount, 0)
            )
        }));
    });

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

    function getRange(): { start: Moment; end: Moment } {
        const today = moment().startOf('day');
        let rangeStart: Moment;
        let rangeEnd: Moment;

        switch (preset.value) {
            case 'today':
                rangeStart = today.clone();
                rangeEnd = today.clone().endOf('day');
                break;
            case 'week':
                rangeStart = today.clone().subtract(6, 'days');
                rangeEnd = today.clone().endOf('day');
                break;
            case 'month':
                rangeStart = today.clone().subtract(30, 'days');
                rangeEnd = today.clone().endOf('day');
                break;
            case 'custom':
                rangeStart = start.value ? moment(start.value).startOf('day') : today.clone().subtract(6, 'days');
                rangeEnd = end.value ? moment(end.value).endOf('day') : today.clone().endOf('day');
                break;
            default:
                rangeStart = today.clone().subtract(6, 'days');
                rangeEnd = today.clone().endOf('day');
        }

        if (rangeEnd.isAfter(today.clone().endOf('day'))) {
            rangeEnd = today.clone().endOf('day');
        }

        return {start: rangeStart, end: rangeEnd};
    }

    function filterData(rawData: RawDashboardData[], rangeStart: Moment, rangeEnd: Moment): RawDashboardData[] {
        return rawData.filter(item => {
            const date = moment(item.date);
            return date.isBetween(rangeStart, rangeEnd, undefined, '[]');
        });
    }

    function calculateMetrics(filtered: RawDashboardData[]): DashboardMetrics {
        const allUserIds = filtered.map(d => d.user?.id).filter(id => id !== undefined);
        const uniqueUsers = new Set(allUserIds).size;
        const revenue = filtered.reduce((sum, d) => sum + d.amount, 0);
        const orders = filtered.length;
        const avgOrderValue = orders ? Math.round(revenue / orders) : 0;

        return {revenue, orders, avgOrderValue, uniqueUsers};
    }

    async function fetchData() {
        loading.value = true;
        try {
            const rawData: RawDashboardData[] = await $fetch('/api/mockGenerator');
            const {start: rangeStart, end: rangeEnd} = getRange();

            const filtered = filterData(rawData, rangeStart, rangeEnd);

            points.value = filtered.map(d => ({
                category: d.category,
                amount: d.amount,
                date: d.date
            }));

            metrics.value = calculateMetrics(filtered);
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
        points,
        metrics,
        dates,
        categorySeries,
        setPreset,
        setCustomRange,
        fetchData
    };
});
