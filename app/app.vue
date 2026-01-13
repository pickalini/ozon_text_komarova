<script setup lang="ts">
import "./assets/styles/main.css";
import ExpenseForm from "./components/ExpenseForm.vue";
import SummaryBlock from "./components/SummaryBlock.vue";
import ExpenseList from "./components/ExpenseList.vue";
import ExpensesChart from "./components/ExpensesChart.vue";
</script>

<template>
  <div class="container">
    <h1>Expense Tracker</h1>

    <div style="display: grid; gap: 16px">
      <div style="display: grid; gap: 16px; grid-template-columns: 1fr 1fr">
        <ExpenseForm />
        <SummaryBlock />
      </div>

      <ExpenseList />
      <ExpensesChart />
    </div>
  </div>
</template>
