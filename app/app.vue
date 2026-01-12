<script setup lang="ts">
import { CATEGORIES } from "./constants/categories";
</script>

<template>
  <div class="container">
    <h1>Expense Tracker</h1>

    <div class="card">
      <div>Категории (тест):</div>
      <ul>
        <li v-for="c in CATEGORIES" :key="c.id">{{ c.id }} — {{ c.name }}</li>
      </ul>
    </div>
  </div>
</template>
