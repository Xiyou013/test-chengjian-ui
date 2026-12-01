<template>
    <view>
        <view class="custom-navbar">
        </view>

        <view class="side-bar-wrapper" :style="'height: calc(100vh - ' + navbarHeight + 'px)'">
            <c-side-bar :value="sideBarIndex" @change="onSideBarChange">
                <c-side-bar-item v-for="(item, index) in categories" :key="index" :value="item.value || index"
                    :label="item.label" :icon="item.icon" :badge-props="item.badgeProps" />
            </c-side-bar>
            <scroll-view class="content" scroll-y scroll-with-animation :scroll-top="scrollTop" @scroll="onScroll">
                <view v-for="(item, index) in categories" :key="index" class="section">
                    <view class="title">
                        {{ item.title || item.label }}
                    </view>

                    <c-grid :column="3" :border="false">
                        <c-grid-item v-for="(cargo, index1) in item.items" :key="index1" t-class-image="image"
                            :text="cargo.label" :image="cargo.image"
                            :image-props="{ shape: 'round', lazy: true, mode: 'aspectFit' }" />
                    </c-grid>
                </view>
            </scroll-view>
        </view>
    </view>
</template>

<script setup lang="ts">
import { getCurrentInstance, onBeforeUnmount, onMounted, ref } from 'vue';
import {
    CSideBar, CSideBarItem, CGrid, CGridItem,
} from '@chengjian/foundation-uniapp';
import type {
    CSideBarItemProps, CSideBarProps,
} from '@chengjian/foundation-uniapp';
import wordmarkUrl from '@chengjian/foundation-uniapp/examples/assets/autocomplete-wordmark.png';


defineOptions({ options: { styleIsolation: 'shared' } });

interface Cargo { label: string; image: string }
interface Category {
    label: string;
    title?: string;
    value?: number;
    icon?: string;
    disabled?: boolean;
    badgeProps?: CSideBarItemProps['badgeProps'];
    items: Cargo[];
}
const image = wordmarkUrl;
const items: Cargo[] = Array.from({ length: 12 }, (_, index) => ({ label: index % 3 === 2 ? '最多六个文字' : '标题文字', image }));

const categories: Category[] = [
    {
        label: '选项一',
        title: '标题一',
        icon: 'app',
        badgeProps: {},
        items,
    },
    {
        label: '选项二',
        title: '标题二',
        icon: 'app',
        badgeProps: {
            dot: true,
        },
        items: items.slice(0, 9),
    },
    {
        label: '选项三',
        title: '标题三',
        icon: 'app',
        badgeProps: {},
        items: items.slice(0, 9),
    },
    {
        label: '选项四',
        title: '标题四',
        icon: 'app',
        badgeProps: {
            count: 6,
        },
        items: items.slice(0, 6),
    },
    {
        label: '选项五',
        title: '标题五',
        icon: 'app',
        badgeProps: {},
        items: items.slice(0, 3),
    },
];

const sideBarIndex = ref<number>(1);
const scrollTop = ref<number>(0);
const navbarHeight = ref<number>(0);
const offsetTopList = ref<number[]>([]);
let lastScrollTop: number = 0;

const instance = getCurrentInstance();
let measureTimer: ReturnType<typeof setTimeout> | undefined;

onMounted(() => {
    measureTimer = setTimeout(getCustomNavbarHeight, 30);
});

onBeforeUnmount(() => {
    if (measureTimer !== undefined) clearTimeout(measureTimer);
});

const getCustomNavbarHeight = (): void => {
    if (!instance?.proxy) return;
    let query = uni.createSelectorQuery().in(instance.proxy);
    // #ifdef MP-ALIPAY
    query = uni.createSelectorQuery();
    // #endif
    query.selectAll('.title').boundingClientRect();
    query.select('.custom-navbar').boundingClientRect();
    query.exec((result: [UniApp.NodeInfo[], UniApp.NodeInfo | null]) => {
        navbarHeight.value = result[1]?.height ?? 0;
        offsetTopList.value = (result[0] ?? []).map((item) => (item.top ?? 0) - navbarHeight.value);
        scrollTop.value = offsetTopList.value[sideBarIndex.value] ?? 0;
    });
};

const onSideBarChange: NonNullable<CSideBarProps['onChange']> = (event) => {
    const { value } = event;
    sideBarIndex.value = Number(value);
    scrollTop.value = offsetTopList.value[sideBarIndex.value] ?? 0;
};

const onScroll = (event: { detail: { scrollTop: number } }): void => {
    const { scrollTop: currentScrollTop } = event.detail;
    const threshold = 50; // 下一个标题与顶部的距离
    const direction = currentScrollTop > lastScrollTop ? 'down' : 'up';
    lastScrollTop = currentScrollTop;

    // 动态调整阈值：向下滚动时增大阈值，向上时减小
    const dynamicThreshold = direction === 'down' ? threshold * 1.5 : threshold * 0.8;

    // 使用二分查找优化查找效率
    const findNearestIndex = (arr: number[], target: number): number => {
        let left = 0;
        let right = arr.length - 1;
        let result = 0;
        while (left <= right) {
            const mid = Math.floor((left + right) / 2);
            if (arr[mid] <= target + dynamicThreshold) {
                result = mid;
                left = mid + 1;
            } else {
                right = mid - 1;
            }
        }
        return result;
    };
    const newIndex = findNearestIndex(offsetTopList.value, currentScrollTop);
    if (newIndex !== sideBarIndex.value) sideBarIndex.value = newIndex;
};
</script>

<style lang="less" scoped>
page {
    background-color: var(--td-bg-color-container);
}

page .round-image {
    border-radius: 12rpx;
}

.side-bar-wrapper {
    display: flex;
    height: 100vh;

    --td-grid-item-text-font: var(--td-font-body-small);
}

.side-bar-wrapper .content {
    flex: 1;
}

.side-bar-wrapper .section {
    padding: 32rpx 0;
}

.side-bar-wrapper .title {
    padding-left: 40rpx;
    margin-bottom: 8rpx;
    font: var(--td-font-body-medium);
    color: var(--td-text-color-primary);
}

.side-bar-wrapper :deep(.image) {
    width: 96rpx;
    height: 96rpx;
    position: relative;
}

.side-bar-wrapper :deep(.image)::before {
    content: ' ';
    position: absolute;
    top: 0;
    left: 0;
    width: 200%;
    height: 200%;
    border-radius: 24rpx;
    border: 2rpx solid var(--td-gray-color-4);
    transform-origin: 0 0;
    transform: scale(0.5);
}
</style>