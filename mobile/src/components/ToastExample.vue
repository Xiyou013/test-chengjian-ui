<script setup lang="ts">
import { ref } from 'vue'

defineOptions({ options: { styleIsolation: 'apply-shared' } })
defineProps<{ covered: boolean }>()
const message = ref('操作成功')
function showFeedback() {
  const title = message.value.trim()
  if (title) uni.showToast({ title, icon: 'none' })
}
</script>

<template>
  <view class="panel">
    <text class="panel-title">轻提示</text>
    <label class="field-label" for="toast-message">提示内容</label>
    <view v-if="covered" class="field-input field-preview">{{ message || '输入提示文字' }}</view>
    <input v-else id="toast-message" v-model="message" class="field-input" placeholder="输入提示文字" :maxlength="30" />
    <button class="primary-action" :disabled="!message.trim()" @tap="showFeedback">显示提示</button>
  </view>
</template>
