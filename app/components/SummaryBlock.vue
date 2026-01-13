<script setup lang="ts">
import { computed } from "vue";
import { CATEGORIES } from "../constants/categories";
import { useExpenses } from "../composables/useExpenses";
import { formatRub } from "../utils/format";

const { expenses } = useExpenses();

const total = computed(() => {
  return expenses.value.reduce((sum, e) => sum + e.amount, 0);
});

const byCategory = computed(() => {
  //считаем суммы по categoryId
  const sums = new Map<string, number>();

  for (const e of expenses.value) {
    sums.set(e.category, (sums.get(e.category) ?? 0) + e.amount);
  }

  //превращаем в массив для вывода и подставляем имя категории
  return CATEGORIES.map((c) => ({
    id: c.id,
    name: c.name,
    sum: sums.get(c.id) ?? 0,
  })).filter((x) => x.sum > 0);
});
</script>

<template>
  <section class="card summary">
    <h2 class="summary__title">Итоги</h2>

    <p class="summary__total">Всего потрачено: {{ formatRub(total) }}</p>

    <div v-if="byCategory.length > 0" class="summary__by-cat">
      <p class="summary__subtitle">По категориям:</p>

      <ul class="summary__list">
        <li v-for="c in byCategory" :key="c.id" class="summary__item">
          <span class="summary__name">• {{ c.name }}:</span>
          <span class="summary__sum">{{ formatRub(c.sum) }}</span>
        </li>
      </ul>
    </div>
  </section>
</template>
