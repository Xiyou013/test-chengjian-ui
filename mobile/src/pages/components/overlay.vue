<template>
    <view>
        <scroll-view class="stack-background" :scroll-y="!parentOpen && !childOpen">
            <view class="stack-example">
                <c-button block content="打开底部面板" @click="parentOpen = true" />
                <view v-for="item in 18" :key="item" class="stack-row">资料条目 {{ item }}</view>
            </view>
        </scroll-view>

        <c-popup v-model:visible="parentOpen" placement="bottom" :z-index="11500" :overlay-props="{ zIndex: 11499 }"
            prevent-scroll-through>
            <view class="stack-panel">
                <text class="stack-title">底部面板</text>
                <c-button block size="small" content="打开子弹层" @click="childOpen = true" />
                <c-button block size="small" variant="outline" content="确认面板操作" @click="backgroundClicks += 1" />
                <text v-if="backgroundClicks">已确认 {{ backgroundClicks }} 次</text>
            </view>
        </c-popup>

        <c-popup v-model:visible="childOpen" placement="center" :z-index="11600" :overlay-props="{ zIndex: 11599 }"
            prevent-scroll-through>
            <view class="stack-panel stack-panel--child">
                <text class="stack-title">子弹层</text>
                <text>点击遮罩返回底部面板</text>
            </view>
        </c-popup>
    </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { CButton, CPopup } from '@chengjian/foundation-uniapp';

const parentOpen = ref(false);
const childOpen = ref(false);
const backgroundClicks = ref(0);
</script>

<style lang="less" scoped>
.stack-background {
    height: calc(100vh - var(--window-top, 0px) - var(--window-bottom, 0px));
}

.stack-example,
.stack-panel {
    padding: 24rpx;
}

.stack-row {
    padding: 24rpx 0;
    border-bottom: 1px solid var(--td-component-stroke);
}

.stack-panel {
    display: flex;
    flex-direction: column;
    gap: 24rpx;
    background: var(--td-bg-color-container, #fff);
    border-radius: 16rpx;
}

.stack-title {
    font: var(--td-font-title-large, 600 32rpx / 46rpx sans-serif);
}

.stack-panel--child {
    min-width: 360rpx;
}
</style>