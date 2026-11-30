<script setup lang="ts">
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import MobileShell from '../../components/MobileShell.vue'
import ToastExample from '../../components/ToastExample.vue'
import { sections } from '../../navigation'

const section = ref<(typeof sections)[number]>(sections[0])
const input = ref('')
const progress = ref(60)
const choice = ref('')

onLoad((options) => {
  section.value = sections.find(item => item.id === options?.id) ?? sections[0]
})

function confirmPreview() {
  uni.showModal({
    title: '确认弹窗',
    content: '是否结束本次预览？',
    success: result => { choice.value = result.confirm ? '已确认' : '已取消' },
  })
}
</script>

<template>
  <MobileShell v-slot="{ covered }" :current="section.id">
    <text class="page-title">{{ section.label }}</text>
    <ToastExample v-if="section.id === 'toast'" :covered="covered" />
    <view v-else class="panel">
      <text class="panel-title">{{ section.example }}</text>
      <view v-if="section.id === 'layout'" class="columns">
        <view class="column">左列</view><view class="column">中列</view><view class="column">右列</view>
      </view>
      <view v-else-if="section.id === 'input'">
        <label class="field-label" for="sample-input">输入内容</label>
        <view v-if="covered" class="field-input field-preview">{{ input || '请输入文字' }}</view>
        <input v-else id="sample-input" v-model="input" class="field-input" :maxlength="30" placeholder="请输入文字" />
        <text class="count">{{ input.length }} / 30</text>
      </view>
      <view v-else-if="section.id === 'data'">
        <text class="field-label">完成进度 · {{ progress }}%</text>
        <progress :percent="progress" activeColor="#0052d9" :stroke-width="8" border-radius="4" />
        <slider :value="progress" :step="10" activeColor="#0052d9" aria-label="调整进度"
          @change="progress = $event.detail.value" />
      </view>
      <view v-else-if="section.id === 'chat'" class="conversation">
        <text class="bubble question">在哪里查看输入组件？</text>
        <text class="bubble answer">打开「组件」，选择「输入」即可查看示例。</text>
      </view>
      <view v-else-if="section.id === 'dialog'">
        <button class="primary-action" @tap="confirmPreview">打开确认弹窗</button>
        <text v-if="choice" class="count">{{ choice }}</text>
      </view>
    </view>
  </MobileShell>
</template>

<style scoped>
.columns, .conversation { display: flex; gap: 8px; }
.column { flex: 1; padding: 14px 0; border-radius: 6px; background: #edf3ff; color: #0052d9; text-align: center; }
.count { display: block; margin-top: 8px; color: #65768a; font-size: 13px; text-align: right; }
.conversation { flex-direction: column; align-items: flex-start; }
.bubble { max-width: 80%; padding: 10px 12px; border-radius: 10px; font-size: 14px; line-height: 1.6; }
.question { align-self: flex-end; background: #edf3ff; color: #164caa; }
.answer { background: #f2f4f7; color: #34465c; }
</style>
