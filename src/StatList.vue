<script setup>
defineProps({ stats: { type: Array, required: true } }) // { label, value }
</script>

<template>
  <dl class="stats">
    <div v-for="stat in stats" :key="stat.label" class="stat">
      <dt>{{ stat.label }}</dt>
      <dd>{{ stat.value }}</dd>
    </div>
  </dl>
</template>

<style scoped>
.stats {
  display: flex;
  flex-wrap: wrap;
  gap: 20px 48px;
  margin: 0;
}

.stat {
  display: flex;
  flex-direction: column-reverse;
}

.stat dd {
  margin: 0;
  font-size: 2.25rem;
  font-weight: 700;
  line-height: 1.2;
}

@media (max-width: 600px) {
  .stats {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }

  .stat dd {
    font-size: 1.75rem;
  }
}
</style>
