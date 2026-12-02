<script setup lang="ts">
import MobileShell from '../../components/MobileShell.vue'
import { ref, onMounted, computed, inject, nextTick, getCurrentInstance } from 'vue';
import { onReady, onResize, onShow } from '@dcloudio/uni-app';
import wordmarkUrl from '@chengjian/foundation-uniapp/examples/assets/autocomplete-wordmark.png';
import imageSrc from '@chengjian/foundation-uniapp/examples/assets/city-illustration.png';
import icon from '@chengjian/foundation-uniapp/examples/assets/cascader-mark.png';
import illustrationUrl from '@chengjian/foundation-uniapp/examples/assets/city-illustration.jpg';
import demoImageUrl from '@chengjian/foundation-uniapp/examples/assets/demo-alt.png';


import {
  CAvatar, CBadge, CButton, CIcon, CCell, CCollapse, CCollapsePanel, CCountDown, CEmpty
  , CFooter, uniappExampleRoutesKey, CImage, CLoading, CGrid, CGridItem, ActionSheetPlugin
  , CActionSheet, CImageViewer, CProgress, CQrcode, CResult, CSegmented, CSkeleton, CSticky, handlePageScroll
  , CSwiper, CTable, CTag, CCheckTag, CWatermark
} from '@chengjian/foundation-uniapp';
import type {
  CCollapseProps, CFooterProps, CImageInstance, CGridItemProps, CImageViewerProps
  , CResultProps, CSegmentedProps, CSkeletonProps, CStickyProps, CTableProps, CCheckTagProps
  , CWatermarkProps
} from '@chengjian/foundation-uniapp';


defineOptions({ options: { styleIsolation: 'shared' } });
const props = withDefaults(defineProps<{ homeUrl?: string; navbarHeight?: number }>(), {
  navbarHeight: 0,
});

// avatar头像
const image = wordmarkUrl;

// badge徽标
const skylineRender = ref(false);
onMounted(() => {
  const pages = getCurrentPages();
  const page = pages[pages.length - 1];
  skylineRender.value = Boolean(page && 'renderer' in page && page.renderer === 'skyline');
});

// collapse折叠面板
// const activeValues = ref<NonNullable<CCollapseProps['value']>>([0]);
// const handleChange: NonNullable<CCollapseProps['onChange']> = (e) => {
//   activeValues.value = e.value;
// };

// countdown倒计时
const time = 5760000;

// footer页脚
const routes = inject(uniappExampleRoutesKey, {});
const text = 'Copyright © 2021-2031 TD.All Rights Reserved.';
const links = computed<NonNullable<CFooterProps['links']>[]>(() => {
  const pages = getCurrentPages();
  const url = props.homeUrl ?? routes.home ?? (pages[0]?.route ? '/' + pages[0].route : '');
  return [
    [{ name: '底部链接', url, openType: 'navigate' }],
    [{ name: '底部链接', url, openType: 'navigate' }, { name: '底部链接', url: '', openType: 'navigateBack' }],
  ];
});
const logo = {
  icon: wordmarkUrl,
  title: '品牌名称',
};

// image图片
const loadingImage = ref<CImageInstance>();
const customLoadingImage = ref<CImageInstance>();
async function showLoading() {
  await nextTick();
  for (const image of [loadingImage.value, customLoadingImage.value]) {
    if (!image) continue;
    image.isLoading = true;
    image.isFailed = false;
  }
}
onMounted(showLoading);
onShow(showLoading);
const imageLabel = '蓝色楼宇与数据面板插画';

// grid宫格
const image_grid = wordmarkUrl;
const border = {
  color: 'var(--td-border-level-1-color, #E7E7E7)',
};
function onClick() {
  console.log('click grid-item');
}

// imageviewer图片预览
const instance = getCurrentInstance();
const gCustomNavbarHeight = 0;
let isMPAlipay = false;
// #ifdef MP-ALIPAY
isMPAlipay = true;
// #endif
const visible = ref(false);
const showIndex = ref(false);
const closeBtn = ref(false);
const deleteBtn = ref(false);
const images = ref<string[]>([]);
function onClick_image() {
  images.value = [wordmarkUrl, wordmarkUrl];
  showIndex.value = true;
  visible.value = true;
  closeBtn.value = true;
  deleteBtn.value = true;
}
const onChange: NonNullable<CImageViewerProps['onChange']> = (e) => {
  const { index } = e;
  console.log(index);
};
const onDelete: NonNullable<CImageViewerProps['onDelete']> = (e) => {
  const { index } = e;
  console.log(index);
  ActionSheetPlugin.show({
    context: instance?.proxy ?? undefined,
    selector: '#t-action-sheet',
    description: '要删除这张照片吗？',
    items: [
      {
        label: '删除',
        color: '#d54941',
      },
    ],
  });
};
const onClose: NonNullable<CImageViewerProps['onClose']> = (e) => {
  const { trigger } = e;
  console.log(trigger);
  visible.value = false;
};

// result结果展示
const resultList: Array<Pick<CResultProps, 'theme' | 'title' | 'description'>> = [
  {
    title: '成功状态',
    theme: 'success',
    description: '描述文字',
  },
  {
    title: '失败状态',
    theme: 'error',
    description: '描述文字',
  },
  {
    title: '警示状态',
    theme: 'warning',
    description: '描述文字',
  },
  {
    title: '默认状态',
    theme: 'default',
    description: '描述文字',
  },
];

// segmented分段控制器
const valueWithIcon = ref<NonNullable<CSegmentedProps['value']>>(1);
const optionsWithIcon: NonNullable<CSegmentedProps['options']> = [
  { value: 0, label: '选项', icon: 'home' },
  { value: 1, label: '选项', icon: 'home' },
  { value: 2, label: '选项', icon: 'home', disabled: true },
];
const onChangeWithIcon: NonNullable<CSegmentedProps['onChange']> = (e) => {
  valueWithIcon.value = e.value;
};

// skeleton骨架屏
const rowColsAvater: NonNullable<CSkeletonProps['rowCol']> = [
  {
    size: '96rpx',
    type: 'circle',
  },
];
const rowColsImage: NonNullable<CSkeletonProps['rowCol']> = [
  {
    size: '96rpx',
    type: 'rect',
  },
];
const rowColsContent: NonNullable<CSkeletonProps['rowCol']> = [
  {
    width: '50%',
  },
  {
    width: '100%',
  },
];
const rowCol: NonNullable<CSkeletonProps['rowCol']> = [
  {
    width: '100%',
    height: '300rpx',
    borderRadius: '24rpx',
  },
  1,
  {
    width: '61%',
  },
];

// sticky吸顶
const shell = ref<InstanceType<typeof MobileShell>>();
const contentTop = ref(0);
const stickyTop = computed(() => Math.max(contentTop.value, props.navbarHeight));
const offsetContainer: NonNullable<CStickyProps['container']> = () =>
  uni.createSelectorQuery().in(instance?.proxy).select('.sticky_view');
const buttonContainer: NonNullable<CStickyProps['container']> = () =>
  uni.createSelectorQuery().in(instance?.proxy).select('.sticky-container');

function measureContentTop() {
  if (!shell.value) return;
  uni.createSelectorQuery().in(shell.value).select('.page-scroll').boundingClientRect((rect) => {
    if (rect && !Array.isArray(rect)) contentTop.value = rect.top ?? 0;
  }).exec();
}
onReady(measureContentTop);
onResize(() => nextTick(measureContentTop));

function onContentScroll(scrollTop: number) {
  // H5 组件自行监听滚动元素，小程序需要接收 scroll-view 的滚动事件。
  // #ifndef H5
  handlePageScroll({ scrollTop });
  // #endif
}

// swiper轮播图
const swiperList = [
  {
    value: illustrationUrl,
    ariaLabel: '城建插画',
  },
  {
    value: demoImageUrl,
    ariaLabel: '图片2',
  },
  {
    value: wordmarkUrl,
    ariaLabel: '城建 UI 标志',
  },
  {
    value: demoImageUrl,
    ariaLabel: '图片2',
  },
];
const current = 1;
const autoplay = true;
const duration = 500;
const interval = 5000;

// table表格
type ExampleRow = {
  id?: number;
  index: number;
  applicant: string;
  status: string;
  channel: string;
  detail: { email: string };
  operation?: string;
  more?: string;
};
const data: ExampleRow[] = [];
const total = 5;
for (let i = 0; i < total; i++) {
  data.push({
    id: i + 1,
    index: i + 1,
    applicant: ['横向平铺内容不省略', '内容', '内容'][i % 3],
    status: ['横向平铺内容不省略', '内容', '内容'][i % 3],
    channel: ['横向平铺内容不省略', '内容', '内容'][i % 3],
    detail: {
      email: ['横向平铺内容不省略', '内容', '内容'][i % 3],
    },
  });
}
const columns: NonNullable<CTableProps<ExampleRow>['columns']> = [
  { colKey: 'applicant', title: '标题', width: 180 },
  { colKey: 'status', title: '标题', width: 180 },
  { colKey: 'channel', title: '标题', width: 180 },
  { colKey: 'detail.email', title: '标题', width: 180 },
];
const handleRowClick: NonNullable<CTableProps<ExampleRow>['onRowClick']> = (e) => {
  console.log('[row-click]', e);
};
const handleCellClick: NonNullable<CTableProps<ExampleRow>['onCellClick']> = (e) => {
  console.log('[cell-click]', e);
};

// tag标签
// defineOptions({ options: { styleIsolation: 'shared' } });
const mr16 = 'margin-right: 16px;';
const show_tag = ref<boolean[]>([true, true]);
function handleClose(val: any) {
  show_tag.value[val] = false;
}
const items: NonNullable<CCheckTagProps['variant']>[] = ['light', 'dark', 'outline', 'light-outline'];

// watermark水印
const watermark: NonNullable<CWatermarkProps['watermarkContent']> = [
  { text: '水印文本', fontColor: 'black' },
  { url: wordmarkUrl },
];
</script>

<template>
  <MobileShell ref="shell" current="data" @content-scroll="onContentScroll">
    <view class="pilot">
      <c-avatar t-class="avatar-example" :image="image"
        :image-props="{ mode: 'aspectFit', style: 'background-color: #fff' }"
        :badge-props="{ dot: true, offset: [0, 4] }" />
      <c-avatar t-class="avatar-example" t-class-content="external-class-content"
        :badge-props="{ count: 8, offset: [-6, 6] }">
        A
      </c-avatar>
      <c-avatar t-class="avatar-example" icon="user" :badge-props="{ count: 12, offset: [-6, 6] }" />
    </view>
    <view class="pilot">
      <view class="demo-wrapper">
        <c-badge dot :offset="[1, -1]" t-class="wrapper">
          <c-icon name="notification" size="48rpx" aria-label="通知" />
        </c-badge>
        <c-badge count="2" :offset="[2, -2]" t-class="wrapper">
          <c-icon name="notification" size="48rpx" aria-label="通知" />
        </c-badge>
        <c-badge count="NEW" :offset="[0, 2]" aria-role="button" t-class="wrapper">
          <c-button icon="notification" aria-label="通知" shape="square" size="large" />
        </c-badge>
        <!-- 方形徽标 -->
        <c-badge count="2" shape="square" :offset="[1, -2]" t-class="wrapper">
          <c-icon name="notification" size="48rpx" aria-label="通知" />
        </c-badge>
        <!-- 气泡徽标 -->
        <c-badge count="领积分" shape="bubble" aria-role="button" t-class="wrapper">
          <c-button icon="shop" aria-label="商店" shape="square" size="large" />
        </c-badge>
      </view>
      <!-- 角标 -->
      <c-cell title="单行标题" t-class="t-class-cell">
        <template #note>
          <c-badge count="NEW" :offset="skylineRender ? ['-18rpx', '-32rpx'] : [0, 0]" shape="ribbon-left" />
        </template>
      </c-cell>
      <!-- 三角角标 -->
      <c-cell title="单行标题" :bordered="false" t-class="t-class-cell">
        <template #note>
          <c-badge count="NEW" :offset="skylineRender ? ['-24rpx', '-32rpx'] : [0, 0]" shape="triangle-right" />
        </template>
      </c-cell>
    </view>
    <view class="pilot">
      <c-cell title="单行标题" description="一段很长很长的内容文字" left-icon="app" hover arrow>
        <template #note>
          <c-badge :count="16" style="display: inline-flex" />
        </template>
      </c-cell>
    </view>
    <view class="pilot">
      <c-collapse theme="card" :default-value="[3]" expand-icon>
        <c-collapse-panel header="折叠面板标题" :value="0">
          此处可自定义内容此处可自定义内容此处可自定义内容此处可自定义内容此处可自定义内容此处可自定义内容此处可自定义内容此处可自定义内容
        </c-collapse-panel>
        <c-collapse-panel header="折叠面板标题" :value="1">
          此处可自定义内容此处可自定义内容此处可自定义内容此处可自定义内容此处可自定义内容此处可自定义内容此处可自定义内容此处可自定义内容
        </c-collapse-panel>
        <c-collapse-panel header="折叠面板标题" :value="2">
          此处可自定义内容此处可自定义内容此处可自定义内容此处可自定义内容此处可自定义内容此处可自定义内容此处可自定义内容此处可自定义内容
        </c-collapse-panel>
        <c-collapse-panel header="折叠面板标题" disabled :value="3">
          此处可自定义内容此处可自定义内容此处可自定义内容此处可自定义内容此处可自定义内容此处可自定义内容此处可自定义内容此处可自定义内容
        </c-collapse-panel>
      </c-collapse>
    </view>
    <view class="pilot">
      <view class="demo-count-down">
        <text class="demo-count-down-desc"> 时分秒 </text>
        <view class="demo-count-down-content">
          <c-count-down :time="time" />
        </view>
      </view>

      <view class="demo-count-down">
        <text class="demo-count-down-desc"> 带毫秒 </text>
        <view class="demo-count-down-content">
          <c-count-down format="HH:mm:ss:SSS" :time="time" millisecond />
        </view>
      </view>

      <view class="demo-count-down">
        <text class="demo-count-down-desc"> 带方形底 </text>
        <view class="demo-count-down-content">
          <c-count-down content="default" :time="time" theme="square" />
        </view>
      </view>

      <!-- #ifndef APP-HARMONY -->
      <view class="demo-count-down">
        <text class="demo-count-down-desc"> 带圆形底 </text>
        <view class="demo-count-down-content">
          <c-count-down content="default" :time="time" theme="round" />
        </view>
      </view>

      <view class="demo-count-down">
        <text class="demo-count-down-desc"> 带单位 </text>
        <view class="demo-count-down-content">
          <c-count-down content="default" :time="time" split-with-unit theme="round" />
        </view>
      </view>

      <view class="demo-count-down">
        <text class="demo-count-down-desc"> 无底色带单位 </text>
        <view class="demo-count-down-content">
          <c-count-down t-class-count="external-count" t-class-split="external-split" content="default" :time="time"
            split-with-unit />
        </view>
      </view>
      <!-- #endif -->
    </view>
    <view class="pilot">
      <c-empty icon="info-circle-filled" description="描述文字">
        <template #action>
          <c-button theme="primary" size="large"> 操作按钮 </c-button>
        </template>
      </c-empty>
    </view>
    <view class="pilot">
      <view class="footer-example">
        <c-footer :logo="logo"
          :custom-style="{ '--td-footer-logo-icon-width': '144rpx', '--td-footer-logo-icon-height': '48rpx' }" />
        <c-footer :text="text" :links="links[1]" />
      </view>
    </view>
    <view class="pilot">
      <view class="tr">
        <view class="col">
          <view class="text"> 加载默认提示 </view>
          <c-image ref="loadingImage" shape="round" width="72" height="72" />
        </view>
        <view class="col">
          <view class="text"> 加载自定义提示 </view>
          <c-image ref="customLoadingImage" shape="round" loading="slot" width="72" height="72">
            <template #loading>
              <c-loading theme="spinner" size="40rpx" loading />
            </template>
          </c-image>
        </view>
      </view>
      <view class="tr">
        <view class="col">
          <view class="text"> 失败默认提示 </view>
          <c-image id="loading-img" shape="round" src="a" width="72" height="72" />
        </view>
        <view class="col">
          <view class="text"> 失败自定义提示 </view>
          <c-image src="a" shape="round" error="slot" width="72" height="72">
            <template #error>
              <text class="error-text"> 加载失败 </text>
            </template>
          </c-image>
        </view>
      </view>
      <view class="tr image-fit-row">
        <view class="col">
          <view class="text"> 裁切-方角 </view>
          <c-image :src="imageSrc" mode="aspectFill" width="72" height="72" :aria-label="imageLabel" />
        </view>
        <view class="col">
          <view class="text"> 圆角 </view>
          <c-image :src="imageSrc" mode="aspectFill" shape="round" width="72" height="72" :aria-label="imageLabel" />
        </view>
        <view class="col">
          <view class="text"> 圆形 </view>
          <c-image :src="imageSrc" mode="aspectFill" shape="circle" width="72" height="72" :aria-label="imageLabel" />
        </view>
      </view>
    </view>
    <view class="pilot">
      <view class="block">
        <c-grid :border="border" :column="3">
          <c-grid-item t-class-image="image" text="标题文字" :image="image_grid" :badge-props="{ dot: true }" />
          <c-grid-item t-class-image="image" text="标题文字" :image="image_grid" :badge-props="{ count: 8 }" />
          <c-grid-item t-class-image="image" text="标题文字" :image="image_grid" :badge-props="{ count: 'NEW' }" />
        </c-grid>
      </view>

      <view class="block">
        <c-grid :border="border" :column="2" align="center">
          <c-grid-item text="分享" image="slot" description="描述文字">
            <template #image>
              <view class="grid-item__image">
                <c-button variant="text" icon="share" open-type="share" />
              </view>
            </template>
          </c-grid-item>
          <c-grid-item text="收藏" icon="star" description="描述文字" @click="onClick" />
        </c-grid>
      </view>
    </view>
    <view class="pilot">
      <c-button theme="primary" size="large" variant="outline" block @click="onClick_image"> 带操作图片预览 </c-button>

      <c-action-sheet ref="t-action-sheet" />

      <c-image-viewer :using-custom-navbar="!isMPAlipay" :delete-btn="deleteBtn" :close-btn="closeBtn"
        :show-index="showIndex" :visible="visible" :images="images" :custom-navbar-height="gCustomNavbarHeight"
        @change="onChange" @delete="onDelete" @close="onClose" />
    </view>
    <view class="pilot">
      <view class="sticky_view">
        <c-sticky :container="offsetContainer" :offset-top="stickyTop + 0" :z-index="1" custom-style="pointer-events: none">
          <view class="sticky-action sticky-action--offset">
            <c-button size="large" theme="danger" custom-style="width: 104px; pointer-events: auto">吸顶距离</c-button>
          </view>
        </c-sticky>
        <view class="sticky-container">
          <c-sticky :container="buttonContainer" :offset-top="stickyTop + 20" :z-index="1" custom-style="pointer-events: none">
            <view class="sticky-action sticky-action--container">
              <c-button size="large" custom-style="width: 104px; pointer-events: auto">指定容器</c-button>
            </view>
          </c-sticky>
        </view>
      </view>
    </view>
    <view class="pilot">
      <view class="demo-desc"> 基础进度条 </view>
      <view class="progress-example">
        <c-progress :percentage="80" />
        <c-progress :percentage="88" status="warning" />
        <c-progress :percentage="88" status="error" />
        <c-progress :percentage="88" status="success" />
        <c-progress :percentage="88" status="active" />
        <c-progress :percentage="88" track-color="#EAC9FF" color="#CD04FF" t-class-label="external-class-label" />
      </view>

      <view class="demo-desc"> 百分比内显 </view>
      <view class="progress-example">
        <c-progress theme="plump" :percentage="80" />
        <c-progress theme="plump" :percentage="88" status="warning" />
        <c-progress theme="plump" :percentage="88" status="error" />
        <c-progress theme="plump" :percentage="88" status="success" />
        <c-progress theme="plump" :color="{ from: '#0052D9', to: '#00A870' }" :percentage="88" status="active" />
      </view>

      <view class="demo-desc"> 环形进度条 </view>
      <view class="progress-example">
        <c-progress theme="circle" :percentage="30" />
      </view>

      <view class="demo-desc"> 微型环形进度条 </view>
      <view class="progress-example">
        <c-progress theme="circle" size="micro" :percentage="30" :label="false" />
      </view>
    </view>
    <view class="pilot">
      <c-qrcode value="https://tdesign.tencent.com/" :icon="icon"
        :icon-size="{ width: 40, height: (40 * 1097) / 1434 }" />
    </view>
    <view class="pilot">
      <view v-for="(item, index) in resultList" :key="index">
        <view class="demo-section__content">
          <c-result :theme="item.theme" :title="item.title" :description="item.description" />
        </view>
      </view>
      <c-result t-class-image="external-class-image" :image="image">
        <template #title>
          <view> 自定义结果 </view>
        </template>
        <template #description>
          <view> 描述文字 </view>
        </template>
      </c-result>
    </view>
    <view class="pilot">
      <view class="example-segmented">
        <c-segmented block :options="optionsWithIcon" :value="valueWithIcon" @change="onChangeWithIcon" />
      </view>
    </view>
    <view class="pilot">
      <view class="group">
        <view class="group-avatar"><c-skeleton :row-col="rowColsAvater" loading /></view>
        <view class="group-content"><c-skeleton :row-col="rowColsContent" loading /></view>
      </view>

      <view class="group">
        <view class="group-avatar"><c-skeleton :row-col="rowColsImage" loading /></view>
        <view class="group-content"><c-skeleton :row-col="rowColsContent" loading /></view>
      </view>
      <view class="group">
        <view v-for="n in 2" :key="n" class="group-content"><c-skeleton :row-col="rowCol" loading /></view>
      </view>
    </view>
    <view class="pilot">
      <c-swiper :current="current" :autoplay="autoplay" :duration="duration" :interval="interval" :list="swiperList"
        :image-props="{ mode: 'aspectFit' }" :navigation="{ type: 'dots-bar' }" />
    </view>
    <view class="pilot">
      <c-table row-key="id" :columns="columns" :data="data" table-content-width="720px" :show-header="true"
        cell-empty-content="-" @row-click="handleRowClick" @cell-click="handleCellClick" />
    </view>
    <view class="pilot">
      <view class="block">
        <c-tag :custom-style="mr16" variant="light"> 默认 </c-tag>
        <c-tag v-if="show_tag[0]" :custom-style="mr16" variant="light" theme="primary" closable @close="handleClose(0)">
          主要
        </c-tag>
        <c-tag v-if="show_tag[1]" :custom-style="mr16" variant="light" theme="warning" closable @close="handleClose(1)">
          警告
        </c-tag>
        <c-tag :custom-style="mr16" variant="light" theme="danger" disabled> 危险 </c-tag>
        <c-tag variant="light" theme="success"> 成功 </c-tag>
      </view>

      <view class="block">
        <c-tag :custom-style="mr16" theme="default" shape="round"> 默认 </c-tag>
        <c-tag :custom-style="mr16" theme="primary" icon="discount"> 主要 </c-tag>
        <c-tag :custom-style="mr16" theme="warning"> 警告 </c-tag>
        <c-tag :custom-style="mr16" theme="danger"> 危险 </c-tag>
        <c-tag theme="success"> 成功 </c-tag>
      </view>

      <view class="block">
        <c-tag :custom-style="mr16" variant="outline"> 默认 </c-tag>
        <c-tag :custom-style="mr16" variant="outline" theme="primary"> 主要 </c-tag>
        <c-tag t-class="margin-16" :custom-style="mr16" variant="outline" theme="warning"> 警告 </c-tag>
        <c-tag :custom-style="mr16" variant="outline" theme="danger"> 危险 </c-tag>
        <c-tag variant="outline" theme="success"> 成功 </c-tag>
      </view>

      <view class="block">
        <c-tag :custom-style="mr16" variant="light-outline"> 默认 </c-tag>
        <c-tag :custom-style="mr16" variant="light-outline" theme="primary"> 主要 </c-tag>
        <c-tag :custom-style="mr16" variant="light-outline" theme="warning"> 警告 </c-tag>
        <c-tag :custom-style="mr16" variant="light-outline" theme="danger"> 危险 </c-tag>
        <c-tag variant="light-outline" theme="success"> 成功 </c-tag>
      </view>
      <view class="wrapper">
        <template v-for="item in items" :key="item">
          <view class="block">
            <text>{{ item }}</text>
            <c-check-tag size="large" :variant="item" :custom-style="mr16" :content="['已选中态', '未选中态']" />
            <c-check-tag default-checked size="large" :variant="item" :content="['已选中态', '未选中态']" />
          </view>
        </template>
      </view>
    </view>
    <view class="pilot">
      <c-watermark :watermark-content="watermark" :line-space="24" :x="56" :y="76" :width="120" :height="40"
        :alpha="0.3">
        <view style="width: 100%; height: 300px" />
      </c-watermark>
      <c-watermark :watermark-content="watermark" :x="100" :y="140" :width="120" :height="40" movable>
        <view style="width: 100%; height: 300px" />
      </c-watermark>
    </view>
    <view class="pilot">

    </view>
  </MobileShell>
</template>

<style lang="less" scoped>
@import '@chengjian/foundation-uniapp/examples/progress/progress.less';

.pilot {
  padding: 10px;
  background: white;
  border: 1px solid #e5e6eb;
  border-radius: 8px;
}

// avatar头像
.avatar-example:not(:last-child) {
  margin-right: 64rpx;
}

:deep(.external-class-content) {
  color: #fff;
  background-color: var(--td-brand-color, #0052d9);
  font-weight: 400;
}

// badge徽标
.demo-wrapper {
  display: flex;
  width: 100%;
  padding: 0 32rpx;
  margin-left: 32rpx;
  margin-top: 28px;
  margin-bottom: 24px;
  align-items: center;
}

:deep(.wrapper) {
  margin-right: 20px;
}

// countdown倒计时
.demo-count-down-desc {
  color: var(--td-text-color-secondary);
  font-size: 28rpx;
}

.demo-count-down-content {
  margin: 32rpx 0 48rpx;
}

.external-count {
  color: #e34d59;
  font-size: 36rpx;
  line-height: 48rpx;
  vertical-align: middle;
}

.external-split {
  font-size: 20rpx;
  margin: 0 10rpx;
}

// image图片
.tr {
  display: flex;
}

.col {
  margin: 0 32rpx;
}

.tr+.tr {
  margin-top: 48rpx;
}

.text {
  font-size: 28rpx;
  color: var(--td-text-color-secondary);
  line-height: 44rpx;
  margin-bottom: 32rpx;
}

.error-text {
  font-size: 20rpx;
  font-weight: 400;
}

// grid宫格
.block {
  display: block;
  margin-bottom: 32rpx;
}

.block :deep(.image) {
  position: inherit;
}

.block :deep(.image)::before {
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

:deep(.grid-item__image) {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background-color: var(--td-bg-color-secondarycontainer);
  border-radius: 12rpx;
}

// progress进度条
.progress-example {
  margin: 28px 0 24px;
  padding: 0 32rpx;
}

// result结果展示
:deep(.external-class-image) {
  width: 100px;
  height: 80px;
}

// skeleton骨架屏
.group {
  display: flex;
  align-items: center;
  gap: 24rpx;
  margin-top: 32rpx;
}

.group-avatar {
  flex: 0 0 96rpx;
}

.group-content {
  flex: 1;
  min-width: 0;
}

// sticky吸顶
.sticky_view {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 150px;
  background-color: var(--bg-color-demo-secondary);
}
.sticky-container { flex: 1; }
.sticky-action { display: flex; justify-content: center; }
.sticky-action--offset { padding-right: 112px; }
.sticky-action--container { padding-left: 112px; }
</style>
