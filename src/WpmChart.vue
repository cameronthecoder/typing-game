<script setup>
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import { useTheme } from 'vuetify'

const HEIGHT = 112
const PADDING = 12
const MAX_DOTS = 25 // beyond this the dots crowd together, so only the line is drawn

const props = defineProps({
  title: { type: String, required: true },
  points: { type: Array, required: true }, // oldest first: { value, detail }
})

const theme = useTheme()
const speeds = computed(() => props.points.map((point) => point.value))
const highest = computed(() => Math.max(...speeds.value))
const lowest = computed(() => Math.min(...speeds.value))
const flat = computed(() => highest.value === lowest.value)

// Draw at the real pixel width, so the line and dots aren't squashed on small screens.
const plot = useTemplateRef('plot')
const width = ref(600)
let resizeObserver

onMounted(() => {
  resizeObserver = new ResizeObserver(([entry]) => (width.value = Math.max(entry.contentRect.width, 1)))
  resizeObserver.observe(plot.value)
})
onBeforeUnmount(() => resizeObserver.disconnect())
</script>

<template>
  <figure class="chart">
    <figcaption>{{ title }}</figcaption>
    <div class="body" :class="{ flat }">
      <div ref="plot" class="plot">
        <v-sparkline
          :model-value="speeds"
          :width="width"
          :height="HEIGHT"
          :padding="PADDING"
          :min="flat ? lowest - 1 : lowest"
          :max="flat ? highest + 1 : highest"
          :line-width="2"
          :show-markers="points.length <= MAX_DOTS"
          :marker-size="10"
          :marker-stroke="theme.current.value.colors.background"
          color="fill"
          interactive
          tooltip
          role="img"
          :aria-label="`${title}: ${speeds.join(', ')}`"
        >
          <template #tooltip="{ index }">
            <template v-if="points[index]">
              <strong>{{ points[index].value }} WPM</strong><br>
              {{ points[index].detail }}
            </template>
          </template>
        </v-sparkline>
      </div>
      <div class="scale" aria-hidden="true">
        <span>{{ highest }}</span>
        <span v-if="!flat">{{ lowest }}</span>
      </div>
    </div>
  </figure>
</template>

<style scoped>
.chart {
  --inset: 12px; /* matches PADDING, so the hairlines meet the highest and lowest points */
  margin: 0;
}

figcaption {
  margin-bottom: 8px;
  font-size: 1.125rem;
  font-weight: 700;
}

.body {
  display: flex;
  gap: 8px;
}

.plot {
  position: relative;
  flex: 1;
  min-width: 0;
}

/* Hairlines at the highest and lowest round */
.plot::before {
  content: '';
  position: absolute;
  inset: var(--inset) 0;
  border-block: 1px solid rgba(var(--v-theme-primary), 0.15);
}

.flat .plot::before {
  bottom: 50%;
  top: auto;
  border-top: 0;
}

.plot :deep(svg) {
  position: relative;
  width: 100%;
  overflow: visible;
  stroke-linejoin: round;
}

.scale {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  font-size: 0.875rem;
  line-height: calc(var(--inset) * 2);
  font-variant-numeric: tabular-nums;
}

.flat .scale {
  justify-content: center;
}
</style>
