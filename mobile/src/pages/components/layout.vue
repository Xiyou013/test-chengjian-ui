<script setup lang="ts">
import MobileShell from '../../components/MobileShell.vue'
import { onPageScroll } from '@dcloudio/uni-app';
import { nextTick, onMounted, ref, getCurrentInstance, onBeforeUnmount, inject } from 'vue';
import {
  CButton, CLoading, CDivider, CFab, CIcon, CCol, CRow, CLink, CParagraph, CText
  , ExcelIcon, WordIcon, PdfIcon, PptIcon, ZipIcon, Mp4Icon, Mp3Icon, ImageIcon, MarkdownIcon
  , CExamplePanel, CExampleHeader, CBackTop, CDrawer, uniappExampleRoutesKey, CNavbar, canUseVirtualHost
  , CSteps, CStepItem, CTabBar, CTabBarItem, CTabs, CTabPanel
} from '@chengjian/foundation-uniapp';
import type {
  CFabProps, CParagraphProps, CTextProps, FileIconProps, SkeletonRowColObj, CSkeletonProps
  , CDrawerProps, CIndexesProps, CStepsProps
} from '@chengjian/foundation-uniapp';

const skylineRender = ref<boolean>(true);

onMounted(() => {
  const pages = getCurrentPages();
  const page: unknown = pages[pages.length - 1];
  skylineRender.value = typeof page === 'object' && page !== null && 'renderer' in page && page.renderer === 'skyline';
});

const handleClick: NonNullable<CFabProps['onClick']> = (event) => {
  console.log(event);
};

const prefixIcons: string[] = ['arrow-up', 'plus', 'calendar', 'search'];
interface IconTapContext {
  name: string;
  type?: 'prefix';
}
const onIconTap = ({ name, type }: IconTapContext): void => {
  if (type === 'prefix') return;
  uni.showToast({ title: name, icon: 'none', duration: 1000 });
};

const content: string =
  'ChengJian 秉承开放的设计理念从创立之初就采用开源协作的方式进行设计和开发。协作方案讨论、组件设计以及 API 设计，包括源代码在内均在公司内部完全开放，赢得了内部开发者和设计师的广泛关注。ChengJian 遵循平等、开放、严格的原则，不论参与者的角色如何。';
const ellipsisExpandable: NonNullable<CParagraphProps['ellipsis']> = {
  row: 2,
  expandable: true,
  collapsible: true,
};
const ellipsisCustomSuffix: NonNullable<CParagraphProps['ellipsis']> = {
  row: 1,
  expandable: true,
  collapsible: false,
  suffix: true,
};

const copyableCustomSuffix: NonNullable<CTextProps['copyable']> = {
  suffix: true,
};

const iconProps: FileIconProps = {
  size: '48rpx',
  customStyle: 'display: block; flex: none; width: 48rpx; height: 48rpx;',
};
const files = {
  excel: 'excel-file.xlsx',
  word: 'word-file.docx',
  pdf: 'pdf-file.pdf',
  ppt: 'ppt-file.pptx',
  zip: 'zip-file.zip',
  video: 'video-file.mp4',
  audio: 'audio-file.mp3',
  image: 'image-file.png',
  markdown: 'markdown-file.md',
} as const;
const onIconTap_icon = (name: string): void => {
  uni.showToast({ title: name, icon: 'none', duration: 1000 });
};

type BackTopTheme = 'round' | 'half-round-dark';
const backTopTheme = ref<BackTopTheme>('round');
const scrollTop = ref(0);
const scrollAnchor = ref('');
const scrollTarget = ref(0);
const roundedRow: SkeletonRowColObj & { borderRadius: string } = { size: '327rpx', borderRadius: '24rpx' };
const rowCol: NonNullable<CSkeletonProps['rowCol']> = [roundedRow, 1, { width: '61%' }];

async function returnToTop() {
  // 手动下滑后，再次点击同一个锚点也能触发滚动。
  scrollAnchor.value = '';
  await nextTick();
  scrollAnchor.value = 'layout-top';
}

async function previewBackTop(theme: BackTopTheme) {
  backTopTheme.value = theme;
  scrollAnchor.value = '';
  scrollTarget.value = scrollTop.value;
  await nextTick();

  // 小程序的 scroll-view 无法直接定位页面插槽里的锚点，用同一插槽内的坐标计算偏移。
  const query = uni.createSelectorQuery();
  query.select('#layout-start').boundingClientRect();
  query.select('#backtop-preview').boundingClientRect();
  query.exec(([start, preview]) => {
    if (start && preview) scrollTarget.value = preview.top - start.top;
  });
}

const placement: NonNullable<CDrawerProps['placement']> = 'left';
const sidebar = ref<NonNullable<CDrawerProps['items']>>([]);
const baseSidebar: NonNullable<CDrawerProps['items']> = [
  {
    title: '菜单一',
    icon: 'app',
  },
  {
    title: '菜单二',
    icon: 'album'
  },
  {
    title: '菜单三',
  },
  {
    title: '菜单四',
  },
  {
    title: '菜单五',
  },
  {
    title: '菜单六',
  },
  {
    title: '菜单七',
  },
  {
    title: '菜单八',
  },
];
const visible = ref<boolean>(false);
const gCustomNavbarHeight: number = 0;
let isMPAlipay: boolean = false;
// #ifdef MP-ALIPAY
isMPAlipay = true;
// #endif
const openDrawerBase = (): void => {
  visible.value = true;
  sidebar.value = baseSidebar;
};
const itemClick: NonNullable<CDrawerProps['onItemClick']> = (event) => console.log(event);
const overlayClick: NonNullable<CDrawerProps['onOverlayClick']> = (event) => console.log(event);

const routes = inject(uniappExampleRoutesKey, {});
const toBase = (): void => {
  uni.navigateTo({ url: routes.indexes?.base ?? '/pages/components/indexes' });
};

defineOptions({ options: { styleIsolation: 'shared' } });

const props = defineProps<{ homeUrl?: string }>();
const routes_navbar = inject(uniappExampleRoutesKey, {});
const onBack = (): void => { uni.navigateBack(); };
const onGoHome = (): void => {
  const firstPage = getCurrentPages()[0];
  const firstRoute = firstPage?.route;
  const url = props.homeUrl ?? routes_navbar.home ?? (firstRoute ? '/' + firstRoute.replace(/^\//, '') : '');
  if (url) uni.reLaunch({ url });
};
const getIconRealClass = (name: string): string => 'custom-capsule__icon ' + name;
const getIconTClass = (name: string): string => canUseVirtualHost() ? getIconRealClass(name) : '';
const getIconClass = (name: string): string => !canUseVirtualHost() ? getIconRealClass(name) : '';

const toNavigation = (): void => {
  uni.navigateTo({ url: routes.indexes?.base ?? '/pages/components/sidebar' });
};

const first = ref<number>(1);
const second = ref<number>(1);
const third = ref<number>(1);
const getText = (value: number, current: number): string => {
  if (value > current) return '已完成';
  if (value === current) return '当前步骤';
  return '未完成';
};
const onFirstChange: NonNullable<CStepsProps['onChange']> = (event) => { first.value = Number(event.current); };
const onSecondChange: NonNullable<CStepsProps['onChange']> = (event) => { second.value = Number(event.current); };
const onThirdChange: NonNullable<CStepsProps['onChange']> = (event) => { third.value = Number(event.current); };
</script>

<template>
  <MobileShell current="layout" :scroll-anchor="scrollAnchor" :scroll-target="scrollTarget"
    @content-scroll="scrollTop = $event">
    <view id="layout-start" class="pilot">
      <view class="button-example">
        <c-button size="large" icon="app" custom-style="margin-right: 16px;"> 填充按钮 </c-button>
        <c-button size="extra-small" variant="outline" custom-style="margin-right: 16px;"> 描边按钮28 </c-button>
        <c-button size="large" variant="text"> 文字按钮 </c-button>
      </view>

      <view class="button-example">
        <c-button size="large" disabled theme="primary" shape="round" custom-style="margin-right: 16px;"> 填充按钮
        </c-button>
        <c-button size="small" theme="primary" variant="outline" custom-style="margin-right: 16px;"> 描边按钮32 </c-button>
        <c-button size="large" theme="primary" variant="text"> 文字按钮 </c-button>
      </view>

      <view class="button-example">
        <c-button size="large" theme="danger" shape="circle" custom-style="margin-right: 16px;"> 按钮 </c-button>
        <c-button theme="danger" variant="outline" custom-style="margin-right: 16px;"> 描边按钮40 </c-button>
        <c-button size="large" theme="danger" variant="text"> 文字按钮 </c-button>
      </view>

      <view class="button-example">
        <c-button size="large" theme="light" custom-style="margin-right: 16px;"> 填充按钮 </c-button>
        <c-button size="large" theme="light" variant="outline" custom-style="margin-right: 16px;"> 描边按钮48 </c-button>
        <c-button size="large" theme="light" variant="text"> 文字按钮 </c-button>
      </view>

      <view class="button-example">
        <c-button theme="primary" icon="search" shape="square" size="large" aria-label="搜索" />
        <c-button theme="light" size="large" custom-style="margin-right: 16px;">
          <c-loading t-class="loading" theme="spinner" size="40rpx" text="加载中..." />
        </c-button>
        <!-- <c-button v-else theme="light" size="large" loading :loading-props="{ theme: 'spinner' }"
          custom-style="margin-right: 16px;">
          加载中...
        </c-button> -->
      </view>

      <view class="button-example">
        <c-button theme="primary" size="large" block> 通栏按钮 </c-button>
      </view>
    </view>
    <view class="pilot">
      <c-divider />

      <view class="divider-demo__title"> 带文字水平分割线 </view>

      <c-divider content="文字信息" align="left" />
      <c-divider content="文字信息" />
      <c-divider content="文字信息" align="right" />

      <view class="divider-demo__title"> 垂直分割线 </view>

      <view class="divider-wrapper">
        <text class="demo-6__text-color"> 文字信息 </text>
        <c-divider layout="vertical" />
        <text class="demo-6__text-color"> 文字信息 </text>
        <c-divider layout="vertical" />
        <text class="demo-6__text-color"> 文字信息 </text>
      </view>
    </view>
    <view class="pilot">
      <c-fab icon="add" aria-label="增加" @click="handleClick" />
    </view>
    <view class="pilot">
      <view class="icon-demo__list icon-demo__list--custom">
        <view v-for="(item, index) in prefixIcons" :key="index" class="icon-demo__card">
          <c-icon :name="item" size="48rpx" custom-style="display: block; flex: none; width: 48rpx; height: 48rpx;"
            :data-name="item" data-type="prefix" @click="onIconTap({ name: item, type: 'prefix' })" />

          <view class="icon-demo__card-name">
            {{ item }}
          </view>
        </view>
      </view>
    </view>
    <view class="pilot">
      <view class="icon-demo__list icon-demo__list--files">
        <ExcelIcon></ExcelIcon>
        <view class="icon-demo__card">
          <ExcelIcon v-bind="iconProps" :data-name="files.excel" @click="onIconTap_icon(files.excel)" />
          <view class="icon-demo__card-name">{{ files.excel }}</view>
        </view>
        <view class="icon-demo__card">
          <WordIcon v-bind="iconProps" :data-name="files.word" @click="onIconTap_icon(files.word)" />
          <view class="icon-demo__card-name">{{ files.word }}</view>
        </view>
        <view class="icon-demo__card">
          <PdfIcon v-bind="iconProps" :data-name="files.pdf" @click="onIconTap_icon(files.pdf)" />
          <view class="icon-demo__card-name">{{ files.pdf }}</view>
        </view>
        <view class="icon-demo__card">
          <PptIcon v-bind="iconProps" :data-name="files.ppt" @click="onIconTap_icon(files.ppt)" />
          <view class="icon-demo__card-name">{{ files.ppt }}</view>
        </view>
        <view class="icon-demo__card">
          <ZipIcon v-bind="iconProps" :data-name="files.zip" @click="onIconTap_icon(files.zip)" />
          <view class="icon-demo__card-name">{{ files.zip }}</view>
        </view>
        <view class="icon-demo__card">
          <Mp4Icon v-bind="iconProps" :data-name="files.video" @click="onIconTap_icon(files.video)" />
          <view class="icon-demo__card-name">{{ files.video }}</view>
        </view>
        <view class="icon-demo__card">
          <Mp3Icon v-bind="iconProps" :data-name="files.audio" @click="onIconTap_icon(files.audio)" />
          <view class="icon-demo__card-name">{{ files.audio }}</view>
        </view>
        <view class="icon-demo__card">
          <ImageIcon v-bind="iconProps" :data-name="files.image" @click="onIconTap_icon(files.image)" />
          <view class="icon-demo__card-name">{{ files.image }}</view>
        </view>
        <view class="icon-demo__card">
          <MarkdownIcon v-bind="iconProps" :data-name="files.markdown" @click="onIconTap_icon(files.markdown)" />
          <view class="icon-demo__card-name">{{ files.markdown }}</view>
        </view>
      </view>
    </view>
    <view class="pilot">
      <view>
        <c-row>
          <c-col span="8"><view class="grid-cell">col-8</view></c-col>
          <c-col span="8"><view class="grid-cell grid-cell--light">col-8</view></c-col>
          <c-col span="8"><view class="grid-cell">col-8</view></c-col>
        </c-row>

        <c-row>
          <c-col span="4"><view class="grid-cell">col-4</view></c-col>
          <c-col span="16" offset="4"><view class="grid-cell grid-cell--light">col-16 col-offset-4</view></c-col>
        </c-row>

        <c-row>
          <c-col offset="12" span="12"><view class="grid-cell">col-12 col-offset-12</view></c-col>
        </c-row>
      </view>
    </view>
    <view class="pilot">
      <view>
        <view class="link-example">
          <c-link size="small" disabled theme="primary" content="跳转链接" suffix-icon="jump" hover />
          <c-link size="small" content="跳转链接" prefix-icon="link" hover />
          <c-link size="small" underline theme="danger" content="跳转链接" suffix-icon="jump" hover />
        </view>
        <view class="link-example">
          <c-link size="small" theme="warning" content="跳转链接" suffix-icon="jump" hover />
          <c-link size="small" theme="success" content="跳转链接" suffix-icon="jump" hover />
        </view>
      </view>
    </view>
    <view class="pilot">
      <view>
        <view class="typography-example typography-example--border">
          <c-paragraph ellipsis :content="content" />
        </view>

        <view class="typography-example typography-example--border">
          <c-paragraph :ellipsis="ellipsisExpandable" :content="content" />
        </view>

        <view class="typography-example">
          <c-paragraph :ellipsis="ellipsisCustomSuffix" :content="content">
            <template #suffix>
              <c-icon name="chevron-down" />
            </template>
          </c-paragraph>
        </view>
      </view>
      <view>
        <view class="typography-example typography-example--border">
          <c-text copyable content="这是一段可复制的文本" />
        </view>

        <view class="typography-example">
          <c-text :copyable="copyableCustomSuffix" content="这是一段带自定义图标的可复制的文本">
            <template #suffix>
              <c-icon name="smile" color="#0052D9" />
            </template>
          </c-text>
        </view>
      </view>
    </view>
    <view class="pilot">
      <view class="demo">
        <c-example-header title="BackTop 返回顶部" desc="用于当页面过长往下滑动时，帮助用户快速回到页面顶部。" notice="渲染框架支持情况：Skyline、WebView" />
        <c-example-panel title="组件类型" desc="圆形返回顶部" padding>
          <c-button theme="primary" size="large" block variant="outline" data-source="round"
            @click="previewBackTop('round')">
            圆形返回顶部
          </c-button>
        </c-example-panel>
        <c-example-panel desc="半圆形返回顶部" padding>
          <c-button theme="primary" size="large" block variant="outline" data-source="half-round"
            @click="previewBackTop('half-round-dark')">
            半圆形返回顶部
          </c-button>
        </c-example-panel>
        <view id="backtop-preview" />
        <!-- <c-example-panel padding>
          <view class="container-flex">
            <c-skeleton :row-col="rowCol" t-class="skeleton-item" loading />
            <c-skeleton :row-col="rowCol" t-class="skeleton-item" loading />
            <c-skeleton :row-col="rowCol" t-class="skeleton-item" loading />
            <c-skeleton :row-col="rowCol" t-class="skeleton-item" loading />
            <c-skeleton :row-col="rowCol" t-class="skeleton-item" loading />
            <c-skeleton :row-col="rowCol" t-class="skeleton-item" loading />
            <c-skeleton :row-col="rowCol" t-class="skeleton-item" loading />
            <c-skeleton :row-col="rowCol" t-class="skeleton-item" loading />
          </view>
        </c-example-panel> -->

        <c-back-top :theme="backTopTheme" :text="backTopTheme === 'round' ? '顶部' : '返回顶部'" :scroll-top="scrollTop"
          custom-style="bottom: calc(96px + env(safe-area-inset-bottom, 0px)); z-index: 2;" @to-top="returnToTop" />
      </view>
    </view>
    <view class="pilot">
      <c-button variant="outline" block size="large" theme="primary" @click="openDrawerBase"> 带底部插槽 </c-button>

      <c-drawer :visible="visible" :placement="placement" title="标题" :items="sidebar" :using-custom-navbar="!isMPAlipay"
        :custom-navbar-height="gCustomNavbarHeight" @update:visible="(e) => (visible = e)" @overlay-click="overlayClick"
        @item-click="itemClick">
        <template #footer>
          <view class="button-host">
            <c-button size="large" block variant="outline"> 操作 </c-button>
          </view>
        </template>
      </c-drawer>
    </view>
    <view class="pilot">
      <c-example-panel title="01 组件类型" desc="基础索引类型" padding>
        <c-button variant="outline" theme="primary" size="large" block @click="toBase"> 基础用法 </c-button>
      </c-example-panel>
    </view>
    <view class="pilot">
      <c-navbar title="标题文字" :fixed="false">
        <template #capsule>
          <view class="custom-capsule">
            <c-icon size="40rpx" aria-role="button" aria-label="返回" name="chevron-left" :t-class="getIconTClass('back')"
              :class="'' + getIconClass('back')" @click="onBack" />
            <c-icon size="40rpx" aria-role="button" aria-label="首页" name="home" :t-class="getIconTClass('home')"
              :class="'' + getIconClass('home')" @click="onGoHome" />
          </view>
        </template>
      </c-navbar>
    </view>
    <view class="pilot">
      <c-example-panel desc="带图标侧边导航" padding>
        <c-button variant="outline" theme="primary" size="large" block data-target="with-icon" @click="toNavigation()">
          带图标侧边导航
        </c-button>
      </c-example-panel>
    </view>
    <view class="pilot">
      <view class="demo-desc"> 水平带序号步骤条 </view>

      <view class="block">
        <c-steps :current="first" @change="onFirstChange">
          <c-step-item v-for="index in 4" :key="index - 1" :title="getText(first, index - 1)" content="辅助信息" />
        </c-steps>
      </view>

      <view class="demo-desc"> 水平带图标步骤条 </view>

      <view class="block">
        <c-steps :current="second" @change="onSecondChange">
          <c-step-item v-for="index in 4" :key="index - 1" :title="getText(second, index - 1)" content="辅助信息"
            icon="cart" />
        </c-steps>
      </view>

      <view class="demo-desc"> 水平简略步骤条 </view>

      <view class="block">
        <c-steps theme="dot" :current="third" @change="onThirdChange">
          <c-step-item v-for="index in 4" :key="index - 1" :title="getText(third, index - 1)" content="辅助信息" />
        </c-steps>
      </view>
    </view>
    <view class="pilot">
      <!-- 文本 + 图标 + 徽标 -->
      <view class="wrapper">
        <c-tab-bar t-class="t-tab-bar" default-value="label1" :split="false" :fixed="false">
          <c-tab-bar-item :badge-props="{ count: 16 }" aria-label="首页，有16条消息" value="label1" icon="home">
            首页
          </c-tab-bar-item>
          <c-tab-bar-item :badge-props="{ dot: true }" aria-label="应用，有新的消息" value="label2" icon="app">
            应用
          </c-tab-bar-item>
          <c-tab-bar-item :badge-props="{ count: 'New' }" aria-label="聊天，New" value="label3" icon="chat">
            聊天
          </c-tab-bar-item>
          <c-tab-bar-item :badge-props="{ count: '···' }" aria-label="我的，有很多消息" value="label4" icon="user">
            我的
          </c-tab-bar-item>
        </c-tab-bar>
      </view>
    </view>
    <view class="pilot">
      <c-tabs :default-value="0">
        <c-tab-panel label="选项" value="0" :badge-props="{ dot: true, offset: [0, 1] }" />
        <c-tab-panel label="选项" value="1" :badge-props="{ count: 8, offset: [0, 1] }" />
        <c-tab-panel label="选项" value="2" icon="app" />
      </c-tabs>
    </view>
    <view class="pilot">

    </view>
  </MobileShell>
</template>

<style lang="less" scoped>
@import '@chengjian/foundation-uniapp/examples/icon/gallery.css';
@import '@chengjian/foundation-uniapp/examples/typography/paragraph.less';
@import '@chengjian/foundation-uniapp/examples/typography/paragraph.less';
@import '@chengjian/foundation-uniapp/examples/icon/gallery.css';
@import '@chengjian/foundation-uniapp/examples/style.css';
@import '@chengjian/foundation-uniapp/examples/back-top/back-top.less';

.pilot {
  padding: 24px;
  background: white;
  border: 1px solid #e5e6eb;
  border-radius: 8px;
}

.button-example {
  margin: 32rpx;
  display: flex;
  justify-content: space-between;
}

.divider-demo__title {
  font-size: 28rpx;
  color: var(--bg-color-demo-desc);
  padding: 16rpx 32rpx;
  line-height: 40rpx;
}

.divider-wrapper {
  display: flex;
  align-items: center;
  font-size: 28rpx;
  color: var(--td-text-color-primary);
  padding-left: 32rpx;
}

.grid-cell {
  background-color: #0052d9;
  color: #fff;
  font-size: 28rpx;
  line-height: 96rpx;
  margin-bottom: 32rpx;
  text-align: center;
}

.grid-cell--light {
  background-color: #366ef4;
}

.link-example {
  display: flex;
  align-items: center;
  justify-content: space-evenly;
  height: 96rpx;
  background-color: var(--bg-color-demo);
}

.link-example:not(:last-child) {
  margin-bottom: 32rpx;
}

.custom-capsule {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

:deep(.custom-capsule__icon) {
  flex: 1;
  position: relative;
}

:deep(.custom-capsule__icon.home:before) {
  content: '';
  display: block;
  position: absolute;
  left: -1px;
  top: 50%;
  transform: translateY(-50%);
  width: 1px;
  height: 18px;
  background: #e7e7e7;
}

.block {
  background-color: #fff;
  padding: 32rpx 0;
  margin: 32rpx 0 48rpx;
}

.wrapper:not(:last-child) {
  margin-bottom: 32rpx;
}
</style>
