<script setup>
import { computed } from 'vue'

const props = defineProps({ room: { type: Object, required: true } })

const started = computed(() => props.room.phase !== 'lobby')

// Final standings go by WPM, which only counts correct typing, so mashing keys can't win.
const players = computed(() => {
  if (props.room.phase !== 'done') return props.room.players
  return [...props.room.players].sort((a, b) => b.finished - a.finished || b.wpm - a.wpm)
})

function status(player) {
  if (!started.value) return 'Ready'
  if (!player.racing) return 'Next race'
  if (props.room.phase === 'done' && !player.finished) return 'Not finished'
  return `${player.wpm} WPM`
}

function place(player) {
  return players.value.filter((p) => p.finished && p.wpm > player.wpm).length + 1
}
</script>

<template>
  <ul class="players">
    <li v-for="player in players" :key="player.id">
      <div class="row">
        <span class="name">
          <strong v-if="room.phase === 'done' && player.finished">{{ place(player) }}.</strong>
          {{ player.name }}<template v-if="player.id === room.you"> (you)</template>
        </span>
        <span class="status">{{ status(player) }}</span>
      </div>
      <v-progress-linear
        v-if="started && player.racing"
        :model-value="(player.progress / room.words.length) * 100"
        :aria-label="`${player.name}'s progress`"
        color="fill"
        bg-color="track"
        :bg-opacity="1"
        height="8"
        rounded
      />
    </li>
  </ul>
</template>

<style scoped>
.players {
  display: grid;
  gap: 16px;
  width: 100%;
  max-width: 32rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 4px;
}

.name {
  min-width: 0;
  overflow-wrap: anywhere;
}

.status {
  flex-shrink: 0;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
</style>
