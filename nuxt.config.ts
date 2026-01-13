export default defineNuxtConfig({
  devtools: { enabled: true },

  app: {
    head: {
      title: "Expense Tracker",
      meta: [
        { name: "viewport", content: "width=device-width, initial-scale=1" },
      ],
    },
  },
});
