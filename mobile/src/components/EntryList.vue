<script setup lang="ts">
import { openDestination, type Destination } from '../navigation'

defineProps<{
  current: Destination
  items: readonly { id: Destination; label: string; example?: string }[]
}>()
</script>

<template>
  <view class="entries">
    <button v-for="item in items" :key="item.id" class="entry" @tap="openDestination(current, item.id)">
      <text class="entry-label">{{ item.label }}</text>
      <text v-if="item.example" class="entry-example">{{ item.example }}</text>
      <image class="next" src="/static/navigation/next.png" />
    </button>
  </view>
</template>

<style scoped>
.entries { overflow: hidden; border: 1px solid #e2e7ef; border-radius: 12px; background: #fff; }
.entry {
  display: flex; align-items: center; width: 100%; min-height: 54px; gap: 8px; margin: 0;
  padding: 8px 16px; border: 0; border-radius: 0; background: #fff; text-align: left; line-height: 1.5;
}
.entry + .entry { border-top: 1px solid #edf0f4; }
.entry::after { border: 0; }
.entry-label { flex: 1; color: #25364a; font-size: 15px; }
.entry-example { color: #66788e; font-size: 12px; }
.next { flex: none; width: 15px; height: 15px; }
</style>
