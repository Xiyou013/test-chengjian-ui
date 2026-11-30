<script setup lang="ts">
import MobileShell from '../../components/MobileShell.vue'
import { openDestination } from '../../navigation'
</script>

<template>
  <MobileShell current="projects">
    <text class="page-title">项目管理</text>
    <view class="panel">
      <text class="panel-title">城建 UI 移动端</text>
      <text class="secondary-text">uni-app · H5 / 微信小程序</text>
      <button class="primary-action" @tap="openDestination('projects', 'components')">查看组件</button>
    </view>
  </MobileShell>
</template>
