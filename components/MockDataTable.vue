<script setup lang="ts">
defineProps<{ data: Array<{ date: string; amount: number; category: string; user: { id: number; name: string } }> }>()

const categories = ['date', 'amount', 'category', 'user']
</script>

<template>
  <div class="mt-5">
    <h2 class="text-center py-5">Все данные</h2>
    <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
      <thead class="bg-gray-50 dark:bg-gray-800">
      <tr>
        <th
            v-for="category in categories"
            :key="category"
            scope="col"
            class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
        >
          {{ category }}
        </th>
      </tr>
      </thead>
      <tbody class="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
      <tr v-for="(order, rowIndex) in data" :key="rowIndex">
        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
          {{ order.date }}
        </td>
        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
          {{ order.amount }}
        </td>
        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
          {{ order.category }}
        </td>
        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
          <p>id: {{ order.user.id }} - name: {{ order.user.name }}</p>
        </td>
      </tr>
      </tbody>
    </table>
  </div>
</template>