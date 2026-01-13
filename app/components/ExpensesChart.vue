<script setup lang="ts">
import { computed } from "vue";
import { Pie } from "vue-chartjs";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

import { CATEGORIES } from "../constants/categories";
import { useExpenses } from "../composables/useExpenses";

//регистрируем модули chart.js
ChartJS.register(ArcElement, Tooltip, Legend);

const { expenses } = useExpenses();

// Цвета для каждой категории
const categoryColors: Record<string, string> = {
  food: "#FF6B6B", // Красный для еды
  transport: "#4ECDC4", // Бирюзовый для транспорта
  entertainment: "#FFE66D", // Жёлтый для развлечений
  shopping: "#95E1D3", // Мятный для покупок
  other: "#A8DADC", // Голубой для прочего
};

// Считаем суммы по категориям и готовим данные для диаграммы
const chartData = computed(() => {
  const sums = new Map<string, number>();

  //суммируем расходы по категориям
  for (const e of expenses.value) {
    sums.set(e.category, (sums.get(e.category) ?? 0) + e.amount);
  }

  const labels: string[] = [];
  const data: number[] = [];
  const backgroundColor: string[] = [];

  //превращаем в массивы для chart.js
  for (const c of CATEGORIES) {
    const sum = sums.get(c.id) ?? 0;
    if (sum > 0) {
      labels.push(c.name);
      data.push(sum);
      backgroundColor.push(categoryColors[c.id] || "#CCCCCC");
    }
  }

  return {
    labels,
    datasets: [
      {
        data,
        backgroundColor,
        borderWidth: 2,
        borderColor: "#FFFFFF",
      },
    ],
  };
});

// Опции для диаграммы - ограничиваем размер
const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: "right" as const,
      labels: {
        boxWidth: 12,
        padding: 8,
        font: {
          size: 12,
        },
      },
    },
  },
};
</script>

<template>
  <section class="card chart">
    <h2 class="chart__title">Диаграмма расходов</h2>

    <div v-if="chartData.labels.length" class="chart__container">
      <Pie :data="chartData" :options="chartOptions" />
    </div>
    <p v-else class="chart__empty">Нет данных для диаграммы</p>
  </section>
</template>
