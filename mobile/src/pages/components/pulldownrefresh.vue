<template>
    <view>
        <c-pull-down-refresh :value="enable" :loading-texts="['下拉刷新', '松手刷新', '正在刷新', '刷新完成']"
            :using-custom-navbar="!isMPAlipay_pull" :success-duration="600" @refresh="onRefresh" @scroll="onScroll"
            @dragstart="onDragstart" @dragging="onDragging" @dragend="onDragend" @scrolltolower="onScrolltolower"
            @timeout="onTimeout">
            <!-- 包裹页面全部内容 -->
            <view class="demo">
                <c-example-header title="PullDownRefresh 下拉刷新" desc="用于快速刷新页面信息，刷新可以是整页刷新也可以是页面的局部刷新。"
                    notice="渲染框架支持情况：WebView" />
                <view class="pulldown-refresh__content">
                    <c-skeleton :row-col="rowCol1" loading />
                    <view class="row">
                        <c-skeleton :row-col="rowCol2" loading />
                        <c-skeleton :row-col="rowCol2" loading />
                    </view>
                    <view class="row">
                        <c-skeleton :row-col="rowCol2" loading />
                        <c-skeleton :row-col="rowCol2" loading />
                    </view>
                    <view class="row">
                        <c-skeleton :row-col="rowCol2" loading />
                        <c-skeleton :row-col="rowCol2" loading />
                    </view>
                    <view class="text"> 拖拽该区域演示 顶部下拉刷新 </view>
                </view>
                <c-back-top text="顶部" :scroll-top="scrollTop" :visibility-height="100" />
            </view>
        </c-pull-down-refresh>
    </view>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { onUnload } from '@dcloudio/uni-app';
import {
    CBackTop,
    CPullDownRefresh,
    CSkeleton,
    CExampleHeader,
    type CSkeletonProps,
    type CPullDownRefreshProps,
} from '@chengjian/foundation-uniapp';

let isMPAlipay_pull = false;
// #ifdef MP-ALIPAY
isMPAlipay_pull = true;
// #endif
const enable = ref(false);
const scrollTop = ref(0);
const rowCol1: NonNullable<CSkeletonProps['rowCol']> = [
    {
        width: '100%',
        height: '342rpx',
        borderRadius: '24rpx',
    },
];
const rowCol2: NonNullable<CSkeletonProps['rowCol']> = [
    [
        {
            width: '327rpx',
        },
    ],
    [
        {
            width: '200rpx',
        },
    ],
    [
        {
            size: '327rpx',
            borderRadius: '24rpx',
        },
    ],
];
let refreshTimer: ReturnType<typeof setTimeout> | undefined;
function cleanup() {
    if (refreshTimer !== undefined) clearTimeout(refreshTimer);
    refreshTimer = undefined;
}
onBeforeUnmount(cleanup);
onUnload(cleanup);
onMounted(() => startRefresh(1000));
function startRefresh(duration: number) {
    cleanup();
    enable.value = true;
    refreshTimer = setTimeout(() => { enable.value = false; }, duration);
}
function onRefresh() { startRefresh(1500); }
const onScroll: NonNullable<CPullDownRefreshProps['onScroll']> = (e) => {
    const nextScrollTop = e.scrollTop;
    scrollTop.value = nextScrollTop;
};
const onDragstart: NonNullable<CPullDownRefreshProps['onDragstart']> = (e) => {
    console.log('[onDragstart]', e);
};
const onDragging: NonNullable<CPullDownRefreshProps['onDragging']> = (e) => {
    console.log('[onDragging]', e);
};
const onDragend: NonNullable<CPullDownRefreshProps['onDragend']> = (e) => {
    console.log('[onDragend]', e);
};
const onScrolltolower: NonNullable<CPullDownRefreshProps['onScrolltolower']> = () => {
    console.log('[onScrolltolower]', undefined);
};
const onTimeout: NonNullable<CPullDownRefreshProps['onTimeout']> = () => {
    console.log('[onTimeout]', undefined);
};
</script>

<style lang="less" scoped>
.demo {
    padding-bottom: 56rpx;
    overflow: hidden;
}

.demo-title {
    font-size: 48rpx;
    font-weight: 700;
    line-height: 64rpx;
    margin: 48rpx 32rpx 0;
    color: var(--td-text-color-primary);
}

.demo-desc {
    font-size: 28rpx;
    color: var(--td-text-color-secondary);
    margin: 16rpx 32rpx 0;
    line-height: 44rpx;
}

.pulldown-refresh__content {
    margin: 64rpx 32rpx 0;
    position: relative;
}

.row {
    display: flex;
    justify-content: space-between;
    margin-top: 32rpx;
}

.text {
    position: absolute;
    top: 152rpx;
    left: 50%;
    transform: translateX(-50%);
    text-align: center;
    font-size: 32rpx;
    color: var(--td-text-color-disabled);
    width: 686rpx;
}
</style>