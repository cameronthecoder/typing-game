<script setup>
import { mdiClose } from '@mdi/js'
import { computed } from 'vue'
import { dateFormat, formatTime } from './format'
import StatList from './StatList.vue'
import WpmChart from './WpmChart.vue'

const TABLE_LENGTH = 10

const props = defineProps({ history: { type: Array, required: true } }) // newest first
const open = defineModel({ type: Boolean })

function average(key) {
  return props.history.reduce((sum, result) => sum + result[key], 0) / props.history.length
}

const averages = computed(() => [
  { label: 'Average WPM', value: Math.round(average('wpm')) },
  { label: 'Average accuracy', value: `${Math.floor(average('accuracy'))}%` },
  { label: 'Average time', value: formatTime(average('seconds')) },
])

const points = computed(() =>
  props.history.map((result) => ({ value: result.wpm, detail: dateFormat.format(result.date) })).reverse(),
)
</script>

<template>
  <v-dialog v-model="open" max-width="680" scrollable aria-labelledby="history-title">
    <v-card rounded="lg">
      <header class="header">
        <h2 id="history-title">Previous results</h2>
        <v-btn :icon="mdiClose" variant="text" aria-label="Close previous results" @click="open = false" />
      </header>
      <v-card-text class="content">
        <p v-if="!history.length" class="empty">Finish a round and your results will show up here.</p>
        <template v-else>
          <StatList :stats="averages" class="averages" />
          <WpmChart
            v-if="history.length > 1"
            :title="`WPM over your last ${history.length} rounds`"
            :points="points"
          />
          <v-table density="comfortable" class="results">
            <thead>
              <tr>
                <th scope="col">Played</th>
                <th scope="col" class="number">WPM</th>
                <th scope="col" class="number">Accuracy</th>
                <th scope="col" class="number words-column">Words</th>
                <th scope="col" class="number">Time</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="result in history.slice(0, TABLE_LENGTH)" :key="result.date">
                <td>{{ dateFormat.format(result.date) }}</td>
                <td class="number"><strong>{{ result.wpm }}</strong></td>
                <td class="number">{{ result.accuracy }}%</td>
                <td class="number words-column">{{ result.correct }}/{{ result.total }}</td>
                <td class="number">{{ formatTime(result.seconds) }}</td>
              </tr>
            </tbody>
          </v-table>
        </template>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 12px 0 24px;
}

.header h2 {
  font-size: 1.5rem;
  font-weight: 700;
}

.content {
  padding: 12px 24px 24px;
  font-size: 1rem;
  letter-spacing: normal;
}

.averages {
  margin-bottom: 28px;
}

.empty {
  margin: 0;
}

.results {
  margin-top: 16px;
}

.results :is(th, td) {
  white-space: nowrap;
}

.results :is(th, td):first-child {
  padding-left: 0;
}

.results :is(th, td):last-child {
  padding-right: 0;
}

.results .number {
  text-align: right;
  font-variant-numeric: tabular-nums;
}

@media (max-width: 600px) {
  .results :is(th, td) {
    padding-inline: 6px;
  }

  .words-column {
    display: none;
  }
}
</style>
