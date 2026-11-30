<script setup lang="ts">
import MobileShell from '../../components/MobileShell.vue'

function showToast() {
  uni.showToast({ title: '操作成功', icon: 'none' })
}

function showModal() {
  uni.showModal({ title: '确认弹窗', content: '是否结束本次预览？' })
}
</script>

<template>
  <MobileShell current="api">
    <text class="page-title">API</text>
    <view class="panel">
      <text class="panel-title">uni.showToast</text>
      <button class="primary-action" @tap="showToast">显示轻提示</button>
    </view>
    <view class="panel">
      <text class="panel-title">uni.showModal</text>
      <button class="primary-action" @tap="showModal">打开确认弹窗</button>
    </view>
  </MobileShell>
</template>
