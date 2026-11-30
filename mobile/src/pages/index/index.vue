<script setup lang="ts">
import MobileShell from '../../components/MobileShell.vue'
import EntryList from '../../components/EntryList.vue'
import ToastExample from '../../components/ToastExample.vue'

const entries = [
  { id: 'projects', label: '项目管理' },
  { id: 'components', label: '城建ui试验' },
  { id: 'api', label: 'API' },
] as const
</script>

<template>
  <MobileShell v-slot="{ covered }" current="home">
    <text class="page-title">工作台</text>
    <EntryList current="home" :items="entries" />
    <view class="separated"><ToastExample :covered="covered" /></view>
  </MobileShell>
</template>
