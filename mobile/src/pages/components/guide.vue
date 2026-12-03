<template>
    <view>
        <view>
            <view class="main-title">
                <view class="title-major"> 用户引导标题 </view>
                <view class="title-sub"> 按钮用于开启一个闭环的操作任务，如“删除”对象、“购买”商品等。 </view>
            </view>
            <view class="field label-field">
                <c-input label="标签文字" layout="vertical" placeholder="请输入文字" />
            </view>
            <view class="field">
                <c-input label="标签文字" layout="vertical" placeholder="请输入文字" />
            </view>
            <view class="action">
                <c-button block theme="light" size="large"> 重置 </c-button>
                <c-button block theme="primary" size="large"> 确定 </c-button>
            </view>
        </view>

        <c-guide :current="current" :steps="steps" @skip="close" @finish="close">
            <template #body-2>
                <view class="slot-body"> slot展示 用户引导的说明文案 </view>
            </template>
        </c-guide>
    </view>
</template>

<script setup lang="ts">
import { ref, getCurrentInstance, onMounted, onBeforeUnmount } from 'vue';
import { onUnload } from '@dcloudio/uni-app';
import { CButton, getRect, CGuide, CInput, type CGuideStep } from '@chengjian/foundation-uniapp';

const emit = defineEmits<{ close: [] }>();
const instance_guide = getCurrentInstance();
const current = ref(-1);
const steps = ref<CGuideStep[]>([]);
let timer: ReturnType<typeof setTimeout> | undefined;
function cleanup() {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
}
onBeforeUnmount(cleanup);
onUnload(cleanup);
function start() {
    current.value = 0;
    steps.value = [
        {
            element: () => getRect(instance_guide?.proxy, '.main-title'),
            title: '用户引导标题',
            body: '用户引导的说明文案',
            placement: 'center',
        },
        {
            element: () => getRect(instance_guide?.proxy, '.label-field'),
            title: '用户引导标题',
            body: '用户引导的说明文案',
            placement: 'bottom',
            highlightPadding: 0,
        },
        {
            element: () => getRect(instance_guide?.proxy, '.action'),
            title: '用户引导标题',

            // body: '用户引导的说明文案',
            placement: 'bottom-right',
        },
    ];
}
onMounted(() => { timer = setTimeout(start, 100); });
function close() { emit('close'); }
defineExpose({ start });
</script>

<style lang="less" scoped>
.main-title {
    margin: 32rpx;
    display: inline-block;
}

.title-major {
    font-size: 48rpx;
    font-weight: 600;
    line-height: 72rpx;
}

.title-sub {
    font-size: 32rpx;
    font-weight: 400;
    line-height: 48rpx;
    margin-top: 8rpx;
}

.action {
    margin: 64rpx;
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 64rpx;
}

.slot-body {
    margin-top: 8rpx;
    text-align: left;
    color: var(--td-text-color-secondary);
    font-size: 28rpx;
    font-weight: 400;
    line-height: 44rpx;
}
</style>