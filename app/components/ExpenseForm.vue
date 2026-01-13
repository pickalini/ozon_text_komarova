<script setup lang="ts">
import { computed, nextTick, reactive, ref } from "vue";
import { CATEGORIES, type CategoryId } from "../constants/categories";
import { useExpenses } from "../composables/useExpenses";

const { addExpense } = useExpenses();

// данные вводимые пользователем
const amount = ref<number | null>(null); //сумма
const category = ref<CategoryId | "">(""); //категория
const description = ref<string>(""); //описание
const date = ref<string>(""); //дата

//чтобы ошибки не показывались сразу при вводе
const touched = reactive({
  amount: false,
  category: false,
  description: false,
  date: false,
});

const amountEl = ref<HTMLInputElement | null>(null); //фокус после добавления

//текущая дата
function todayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0"); //01 вместо 1
  return `${y}-${m}-${d}`;
}
const today = computed(() => todayISO());

//валидация суммы  // v - значение
function validateAmount(v: number | null): string | null {
  if (v === null) return "Введите сумму";
  if (!Number.isFinite(v)) return "Введите сумму";
  if (v <= 0) return "Сумма должна быть больше 0";
  return null;
}

//вылидиция категории
function validateCategory(v: CategoryId | ""): string | null {
  if (v === "") return "Выберите категорию"; // выбрана из списка
  const ok = CATEGORIES.some((c) => c.id === v); //есть ли в списке (хотя бы один подходит)
  if (!ok) return "Выберите категорию";
  return null;
}

//валидация описания
function validateDescription(v: string): string | null {
  const t = v.trim(); //убираем пробелы в начале и в конце чтобы нельзя было ввести только проблеы
  if (!t) return "Введите описание";
  if (t.length < 3) return "Минимум 3 символа";
  return null;
}

//валидация даты
function validateDate(v: string): string | null {
  if (!v) return "Выберите дату";
  if (v > today.value) return "Дата не может быть в будущем"; //не больше сегодняшней но по факту её и так нельзя выбрать
  return null;
}

//постоянно пересчитываем ошибки
const errors = computed(() => ({
  amount: validateAmount(amount.value),
  category: validateCategory(category.value),
  description: validateDescription(description.value),
  date: validateDate(date.value),
}));

//общая валидация формы
const isValid = computed(() => {
  const e = errors.value;
  return !e.amount && !e.category && !e.description && !e.date; //если все результаты налл значит нет ошибок
});

//показываем ошибку только после blur или submit */
//нужно ли сейчас показывать ошибку
function showError(field: keyof typeof touched) {
  //field может быть только одним из ключей объекта touched
  return touched[field] && Boolean(errors.value[field]); //ошибка существует и поле трогали;
}

function onBlur(field: keyof typeof touched) {
  touched[field] = true; //поле затронули и ушли
}

//для select приводим значение к нужному типу тк браузер отдается значение селекта как строку
function onCategoryChange(e: Event) {
  const v = (e.target as HTMLSelectElement).value as CategoryId | ""; //элемент на котром произошло событие считай за действующий и его значение считай за одну из допустимых категорий или пустую строку
  category.value = v;
}

//при нажатии кнопки отправить
function onSubmit() {
  //показываем ошибки по всем полям
  touched.amount = true;
  touched.category = true;
  touched.description = true;
  touched.date = true;

  if (!isValid.value) return; //проверка валидности, выход если ошибка

  //добавление траты в общий список
  addExpense({
    amount: amount.value as number,
    category: category.value as CategoryId,
    description: description.value.trim(),
    date: date.value,
  });

  //очистка
  amount.value = null;
  category.value = "";
  description.value = "";
  date.value = "";

  //сброс touched
  touched.amount = false;
  touched.category = false;
  touched.description = false;
  touched.date = false;

  //фокус на сумму, безопасный вызов если значение суммы налл, курсор
  nextTick(() => amountEl.value?.focus());
}
</script>

<template>
  <section class="card expense-form">
    <h2 class="expense-form__title">Добавить трату</h2>

    <form class="expense-form__form" @submit.prevent="onSubmit">
      <!--отменяем стандартное пов браузера-->
      <!--сумма-->
      <div class="expense-form__field">
        <label class="expense-form__label">
          Сумма
          <input
            ref="amountEl"
            class="expense-form__input"
            :class="{ 'expense-form__input--invalid': showError('amount') }"
            type="number"
            placeholder="Введите сумму"
            v-model.number="amount"
            @blur="onBlur('amount')"
          />
        </label>
        <div v-if="showError('amount')" class="expense-form__error">
          {{ errors.amount }}
        </div>
      </div>

      <!--категория-->
      <div class="expense-form__field">
        <label class="expense-form__label">
          Категория
          <select
            class="expense-form__input"
            :class="{ 'expense-form__input--invalid': showError('category') }"
            :value="category"
            @change="onCategoryChange"
            @blur="onBlur('category')"
          >
            <option value="" disabled hidden>Выберите категорию</option>

            <option v-for="c in CATEGORIES" :key="c.id" :value="c.id">
              {{ c.name }}
            </option>
          </select>
        </label>
        <div v-if="showError('category')" class="expense-form__error">
          {{ errors.category }}
        </div>
      </div>

      <!--описание-->
      <div class="expense-form__field">
        <label class="expense-form__label">
          Описание
          <input
            class="expense-form__input"
            :class="{
              'expense-form__input--invalid': showError('description'),
            }"
            type="text"
            placeholder="На что потратили?"
            v-model="description"
            @blur="onBlur('description')"
          />
        </label>
        <div v-if="showError('description')" class="expense-form__error">
          {{ errors.description }}
        </div>
      </div>

      <!--дата-->
      <div class="expense-form__field">
        <label class="expense-form__label">
          Дата
          <input
            class="expense-form__input"
            :class="{ 'expense-form__input--invalid': showError('date') }"
            type="date"
            v-model="date"
            :max="today"
            @blur="onBlur('date')"
          />
        </label>
        <div v-if="showError('date')" class="expense-form__error">
          {{ errors.date }}
        </div>
      </div>

      <button class="expense-form__submit" type="submit" :disabled="!isValid">
        Добавить
      </button>
    </form>
  </section>
</template>
