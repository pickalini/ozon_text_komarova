<script setup lang="ts">
import { ref, computed } from "vue";
import { CATEGORIES } from "../constants/categories";
import { useExpenses } from "../composables/useExpenses";
import { formatDateRu, formatRub } from "../utils/format";

const selectedCategory = ref<string>(""); //"" = все категории
const dateFrom = ref<string>(""); //дата "от"
const dateTo = ref<string>(""); //дата "до"
const { expenses, removeExpense } = useExpenses();

//справочник для категорий
const categoryNameById = computed(() => {
  const map = new Map<string, string>(); //ключ зачение
  for (const c of CATEGORIES) map.set(c.id, c.name);
  return map;
});

//обработка удаления
function onRemove(id: string) {
  removeExpense(id);
}

//поиск названия
function getCategoryName(id: string): string {
  const name = categoryNameById.value.get(id);
  if (name) return name;
  return id;
}

//список с фильтрами
const filteredExpenses = computed(() => {
  return expenses.value.filter((e) => {
    //фильтр по категории
    if (selectedCategory.value && e.category !== selectedCategory.value) {
      return false;
    }
    //фильтр по дате ОТ
    if (dateFrom.value && e.date < dateFrom.value) {
      return false;
    }
    //фильтр по дате ДО
    if (dateTo.value && e.date > dateTo.value) {
      return false;
    }
    return true;
  });
});
</script>

<template>
  <section class="card expense-list">
    <h2 class="expense-list__title">Расходы</h2>
    <div class="expense-list__filters">
      <label class="expense-list__filter">
        Категория:
        <select v-model="selectedCategory" class="expense-list__select">
          <option value="">Все</option>
          <option v-for="c in CATEGORIES" :key="c.id" :value="c.id">
            {{ c.name }}
          </option>
        </select>
      </label>
      <label class="expense-list__filter">
        От:
        <input type="date" v-model="dateFrom" class="expense-list__input" />
      </label>

      <label class="expense-list__filter">
        До:
        <input type="date" v-model="dateTo" class="expense-list__input" />
      </label>
    </div>
    <p v-if="filteredExpenses.length === 0" class="expense-list__empty">
      Нет расходов
    </p>

    <div v-else class="expense-list__table-wrap">
      <table class="expense-list__table">
        <thead class="expense-list__thead">
          <tr class="expense-list__tr">
            <th class="expense-list__th">Дата</th>
            <th class="expense-list__th">Категория</th>
            <th class="expense-list__th">Описание</th>
            <th class="expense-list__th expense-list__th--right">Сумма</th>
            <th class="expense-list__th expense-list__th--center">Удалить</th>
          </tr>
        </thead>

        <tbody class="expense-list__tbody">
          <tr
            v-for="e in filteredExpenses"
            :key="e.id"
            class="expense-list__tr"
          >
            <td class="expense-list__td">{{ formatDateRu(e.date) }}</td>

            <td class="expense-list__td">
              {{ getCategoryName(e.category) }}
            </td>

            <td class="expense-list__td" :title="e.description">
              {{ e.description }}
            </td>

            <td class="expense-list__td expense-list__td--right">
              {{ formatRub(e.amount) }}
            </td>

            <td class="expense-list__td expense-list__td--center">
              <button
                class="expense-list__remove"
                type="button"
                aria-label="Удалить расход"
                @click="onRemove(e.id)"
              >
                🗑️
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
