<script setup lang="ts">
import MobileShell from '../../components/MobileShell.vue'
import EntryList from '../../components/EntryList.vue'
import { sections } from '../../navigation'
</script>

<template>
  <MobileShell current="components">
    <text class="page-title">组件</text>
    <text class="field-label">城建ui试验</text>
    <EntryList current="components" :items="sections" />
  </MobileShell>
</template>
