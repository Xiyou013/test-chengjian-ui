<script setup lang="ts">
import MobileShell from '../../components/MobileShell.vue'
import { getCurrentInstance, reactive, ref, onMounted, onBeforeUnmount, inject, computed } from 'vue';
import { onUnload } from '@dcloudio/uni-app';
import {
  ActionSheetPlugin, ActionSheetTheme, CActionSheet, CButton, CDialog, CImage, CDropdownItem
  , CDropdownMenu, uniappExampleRoutesKey, CLoading, CExamplePanel, MessagePlugin, CMessage
  , CNoticeBar, COverlay, CPopover, CPopup, CIcon, CCell, CSwipeCell, Toast, CToast
} from '@chengjian/foundation-uniapp';
import type {
  CActionSheetProps, CDropdownItemProps, CNoticeBarProps, CLinkProps, CSwipeCellProps
  , CIconProps,
} from '@chengjian/foundation-uniapp';
import wordmarkUrl from '@chengjian/foundation-uniapp/examples/assets/autocomplete-wordmark.png';
import buildingMark from '@chengjian/foundation-uniapp/examples/assets/cascader-mark.png';

defineOptions({ options: { styleIsolation: 'shared' } });

// actionsheet动作面板
const instance = getCurrentInstance();
let isMPAlipay = false;
// #ifdef MP-ALIPAY
isMPAlipay = true;
// #endif
function handleAction() {
  ActionSheetPlugin.show({
    theme: ActionSheetTheme.List,
    selector: '#t-action-sheet',
    context: instance?.proxy ?? undefined,
    cancelText: 'cancel',
    items: [
      {
        label: 'Move',
        icon: 'enter',
      },
      {
        label: 'Mark as important',
        icon: 'bookmark',
        color: '#0052D9',
      },
      {
        label: 'Unsubscribe',
        icon: 'pin',
        color: '#E34D59',
      },
      {
        label: 'Add to Tasks',
        icon: 'cloud-upload',
        disabled: true,
      },
    ],
  });
}
const handleSelected: NonNullable<CActionSheetProps['onSelected']> = (e) => {
  console.log(e);
};
const firstGrid: NonNullable<CActionSheetProps['items']> = [
  {
    label: '微信',
    image: wordmarkUrl,
  },
  {
    label: '朋友圈',
    image: wordmarkUrl,
  },
  {
    label: 'QQ',
    image: wordmarkUrl,
  },
  {
    label: '企业微信',
    image: wordmarkUrl,
  },
  {
    label: '收藏',
    icon: 'star',
  },
  {
    label: '刷新',
    icon: 'refresh',
  },
  {
    label: '下载',
    icon: 'download',
  },
  {
    label: '复制',
    icon: 'queue',
  },
];
// const instance = getCurrentInstance();
let isMPAlipay1 = false;
// #ifdef MP-ALIPAY
isMPAlipay1 = true;
// #endif
function handleMultiAction() {
  ActionSheetPlugin.show({
    theme: ActionSheetTheme.Grid,
    selector: '#t-action-sheet',
    context: instance?.proxy ?? undefined,
    description: '动作面板描述文字',
    items: firstGrid.concat(
      new Array(8).fill({
        label: '标题文字',
        icon: 'image',
      }),
    ),
  });
}

// dialog对话框
const dialogs = reactive({
  imageOnTop: false,
  imageOnTopWithContent: false,
  imageOnTopWithTitle: false,
  imageOnMiddle: false,
  imageOnMiddleWithTitle: false,
  imageOnMiddleWithImage: false,
});
type DialogKey = keyof typeof dialogs;
const dialogKey = ref<DialogKey>();
function showDialog(key: DialogKey) {
  dialogs[key] = true;
  dialogKey.value = key;
}
function closeDialog() {
  if (dialogKey.value) dialogs[dialogKey.value] = false;
}

// dropdownmenu下拉菜单
function allowDropdownScroll(event: TouchEvent) {
  // 避免 H5 菜单和遮罩在冒泡时取消 touchmove，保留内外两层的原生滚动。
  event.stopPropagation?.();
}

const product = reactive({
  value: 'all',
  options: [
    {
      value: 'all',
      label: '全部产品',
    },
    {
      value: 'new',
      label: '最新产品',
    },
    {
      value: 'hot',
      label: '最火产品',
    },
    {
      value: 'disabled',
      label: '禁用选项',
      disabled: true,
    },
  ],
});
const sorter = reactive({
  value: 'default',
  options: [
    {
      value: 'default',
      label: '默认排序',
    },
    {
      value: 'price',
      label: '价格从高到低',
    },
  ],
});
const relationKey = `${Math.random()}`;
const onProductChange: NonNullable<CDropdownItemProps['onChange']> = ({ value }) => {
  if (typeof value === 'string') product.value = value;
};

const chineseNumber = '一二三四五六七八九十'.split('');
const singleSelectOptions = new Array(8).fill(null).map((_, i) => ({
  label: `选项${chineseNumber[i]}`,
  value: `option_${i + 1}`,
  disabled: false,
}));
singleSelectOptions.push({
  label: '禁用选项',
  value: 'disabled',
  disabled: true,
});
const doubleColumnsOptions = [
  ...singleSelectOptions,
  {
    label: '禁用选项',
    value: 'disabled',
    disabled: true,
  },
];
const tripleColumnsOptions = [
  ...doubleColumnsOptions,
  {
    label: '禁用选项',
    value: 'disabled',
    disabled: true,
  },
];
tripleColumnsOptions.splice(8, 0, {
  label: `选项${chineseNumber[8]}`,
  value: `option_${9}`,
  disabled: false,
});
const multipleSelect1 = reactive({
  value: ['option_1'],
  options: singleSelectOptions,
});
const relationKey1 = `${Math.random()}`;
const handleMultipleSelect: NonNullable<CDropdownItemProps['onChange']> = ({ value }) => {
  if (Array.isArray(value) && value.every((item): item is string => typeof item === 'string')) {
    multipleSelect1.value = value;
  }
};

// guide引导
const routes = inject(uniappExampleRoutesKey, {});
const handleBaseClick = (): void => {
  uni.navigateTo({ url: routes.indexes?.base ?? '/pages/components/guide' });
};

// loading加载
const skylineRender = ref(false);
onMounted(() => {
  const pages = getCurrentPages();
  const page = pages[pages.length - 1];
  skylineRender.value = Boolean(page && 'renderer' in page && page.renderer === 'skyline');
});

// message消息通知
const props = defineProps<{ linkUrl?: string }>();
const linkUrl = computed(() => {
  const pages = getCurrentPages();
  return props.linkUrl ?? routes.messageLink ?? routes.home ?? (pages[0]?.route ? '/' + pages[0].route : '');
});
function showCloseMessage() {
  MessagePlugin.info({
    context: instance?.proxy ?? undefined,
    offset: ['180rpx', 32],
    content: '这是一条带关闭的消息通知',
    duration: -1,
    link: {
      content: '按钮',
      navigatorProps: {
        url: linkUrl.value,
      },
    },
    closeBtn: true,
  });
}
function showScrollMessage() {
  MessagePlugin.info({
    context: instance?.proxy ?? undefined,
    offset: [90, 32],
    marquee: {
      speed: 50,
      loop: -1,
      delay: 5000,
    },
    icon: false,
    content: '这是一条滚动的通知信息',
    duration: -1,
  });
}
function showWarnMessage() {
  MessagePlugin.warning({
    context: instance?.proxy ?? undefined,
    offset: [90, 32],
    duration: 5000,
    content: '这是一条需要用户关注到的警示通知',
  });
}
function showSuccessMessage() {
  MessagePlugin.success({
    context: instance?.proxy ?? undefined,
    offset: [90, 32],
    duration: 5000,
    content: '这是一条成功的提示消息',
  });
}
function showErrorMessage() {
  MessagePlugin.error({
    context: instance?.proxy ?? undefined,
    offset: [90, 32],
    duration: 5000,
    content: '这是一条错误提示通知',
  });
}

// noticebar公告栏
const visible = ref(true);
const click: NonNullable<CNoticeBarProps['onClick']> = (e) => {
  const { trigger } = e;
  if (trigger === 'suffix-icon') visible.value = false;
};
const navigatorProps = computed<NonNullable<CLinkProps['navigatorProps']>>(() => ({ url: linkUrl.value }));
const marquee1: NonNullable<CNoticeBarProps['marquee']> = {
  speed: 80,
  loop: -1,
  delay: 0,
};
const marquee2: NonNullable<CNoticeBarProps['marquee']> = {
  speed: 60,
  loop: -1,
  delay: 0,
};
const content = ref(['君不见', '高堂明镜悲白发', '朝如青丝暮成雪', '人生得意须尽欢', '莫使金樽空对月']);
const click_notice: NonNullable<CNoticeBarProps['onClick']> = () => {
  console.log('占位：函数 click 未声明');
};

// overlay遮罩层
const visible_overlay = ref(false);
function handleClick() {
  visible_overlay.value = true;
}
function handleOverlayClick() {
  visible_overlay.value = !visible_overlay.value;
}
const openStacked = (): void => {
  uni.navigateTo({ url: routes.indexes?.base ?? '/pages/components/overlay' });
};

// popover弹出气泡
const visible_popover = reactive({
  dark: false,
  light: false,
  success: false,
  brand: false,
  warning: false,
  error: false,
});
function showPopover(target: keyof typeof visible_popover) {
  visible_popover[target] = !visible_popover[target];
}

// popup弹出层
const bottomPopupVisible = ref(false);
const centerPopupVisible = ref(false);
const closeIconCustomStyle: NonNullable<CIconProps['customStyle']> = {
  position: 'absolute',
  left: '50%',
  marginLeft: '-16px',
  bottom: 'calc(-1 * (24px + 32px))',
};

// pulldownrefresh下拉刷新
const onClickTo = (): void => {
  uni.navigateTo({ url: routes.indexes?.base ?? '/pages/components/pulldownrefresh' });
};

// swipecell滑动操作
const right = ref<NonNullable<CSwipeCellProps['right']>>([
  {
    text: '删除',
    className: 'btn delete-btn',
  },
]);
const left = ref<NonNullable<CSwipeCellProps['left']>>([
  {
    text: '选择',
    className: 'btn favor-btn',
  },
]);
const onActionClick: NonNullable<CSwipeCellProps['onClick']> = (detail) => {
  uni.showToast({
    title: `你点击了${detail.text}`,
    icon: 'none',
  });
};

const rightIcon: NonNullable<CSwipeCellProps['right']> = [
  {
    icon: 'edit',
    className: 'btn edit-btn',
  },
  {
    icon: 'delete',
    className: 'btn delete-btn',
  },
];
function onDelete() {
  uni.showToast({
    title: '你点击了删除',
    icon: 'none',
  });
}
function onEdit() {
  uni.showToast({
    title: '你点击了编辑',
    icon: 'none',
  });
}

// toast轻提示
// const instance = getCurrentInstance();
// const skylineRender = ref(false);
onMounted(() => {
  const pages = getCurrentPages();
  const page = pages[pages.length - 1];
  skylineRender.value = Boolean(page && 'renderer' in page && page.renderer === 'skyline');
});
function showText() {
  Toast({
    context: instance?.proxy ?? undefined,
    selector: '#t-toast',
    message: '轻提示文字内容',
  });
}
function showMultiText() {
  Toast({
    context: instance?.proxy ?? undefined,
    selector: '#t-toast',
    message: '最多一行展示十个汉字宽度限制最多不超过三行文字',
  });
}
function showHorizontalText() {
  Toast({
    context: instance?.proxy ?? undefined,
    selector: '#t-toast',
    message: '带横向图标',
    icon: 'check-circle',
  });
}
function showVerticalText() {
  Toast({
    context: instance?.proxy ?? undefined,
    selector: '#t-toast',
    message: '带竖向图标',
    icon: 'check-circle',
    direction: 'column',
  });
}
function showLoading() {
  Toast({
    context: instance?.proxy ?? undefined,
    selector: '#t-toast',
    message: '加载中...',
    theme: 'loading',
    direction: 'column',
  });
}
function showSuccessToast() {
  Toast({
    context: instance?.proxy ?? undefined,
    selector: '#t-toast',
    message: '成功文案',
    theme: 'success',
    direction: 'column',
  });
}
function showWarningToast() {
  Toast({
    context: instance?.proxy ?? undefined,
    selector: '#t-toast',
    message: '警告文案',
    theme: 'warning',
    direction: 'column',
  });
}
function showErrorToast() {
  Toast({
    context: instance?.proxy ?? undefined,
    selector: '#t-toast',
    message: '错误文案',
    theme: 'error',
    direction: 'column',
  });
}
</script>

<template>
  <MobileShell current="toast">
    <view class="pilot">
      <view>
        <c-action-sheet ref="t-action-sheet" :using-custom-navbar="!isMPAlipay" @selected="handleSelected" />
        <c-button size="large" variant="outline" block theme="primary" @click="handleAction"> 列表型选项状态 </c-button>
      </view>
      <view>
        <c-action-sheet ref="t-action-sheet" :using-custom-navbar="!isMPAlipay1" @selected="handleSelected" />
        <c-button size="large" variant="outline" block theme="primary" @click="handleMultiAction"> 带翻页宫格型 </c-button>
      </view>
    </view>
    <view class="pilot">
      <c-button t-class="wrapper" theme="primary" size="large" variant="outline" data-key="dialogs.imageOnMiddle" block
        @click="showDialog('imageOnMiddle')">
        图片居中-带标题描述
      </c-button>
      <c-dialog :visible="dialogs.imageOnMiddle" title="对话框标题" close-btn content="告知当前状态、信息和解决方法，等内容。描述文案尽可能控制在三行内"
        :confirm-btn="{ content: '确定', variant: 'base' }" cancel-btn="取消" @confirm="closeDialog" @cancel="closeDialog"
        @close="closeDialog">
        <template #middle>
          <c-image :src="wordmarkUrl" mode="aspectFit"
            custom-style="display: block; width: 100%; height: 160px; margin-top: var(--td-spacer-3, 24px);" />
        </template>
      </c-dialog>
    </view>
    <view class="pilot dropdown-example" @touchmove.capture="allowDropdownScroll">
      <view>
        <c-dropdown-menu :relation-key="relationKey">
          <c-dropdown-item :options="product.options" placement="right" :value="product.value"
            :relation-key="relationKey" @change="onProductChange" />
          <c-dropdown-item :options="sorter.options" placement="right" :default-value="sorter.value"
            :relation-key="relationKey" />
        </c-dropdown-menu>
      </view>
      <view>
        <c-dropdown-menu :relation-key="relationKey1">
          <c-dropdown-item label="单列多选" :options="multipleSelect1.options" :value="multipleSelect1.value" multiple
            :relation-key="relationKey1" @change="handleMultipleSelect" />
          <c-dropdown-item label="双列多选" options-columns="2" :options="doubleColumnsOptions"
            :default-value="['option_1', 'option_2']" multiple :relation-key="relationKey1" />
          <c-dropdown-item label="三列多选" options-columns="3" :options="tripleColumnsOptions"
            :default-value="['option_1', 'option_2', 'option_3']" multiple :relation-key="relationKey1" />
        </c-dropdown-menu>
      </view>
    </view>
    <view class="pilot">
      <view style="text-align: center">
        <c-button theme="primary" content="用户引导" @click="handleBaseClick" />
      </view>
    </view>
    <view class="pilot">
      <c-example-panel title="01 组件类型" desc="纯图标" padding>
        <view class="loading-container-flex">
          <c-loading v-if="!skylineRender" theme="circular" size="40rpx" t-class="wrapper" />
          <c-loading theme="spinner" size="40rpx" t-class="wrapper" />
          <c-loading theme="dots" size="80rpx" t-class="wrapper" />
          <c-loading theme="custom" t-class="wrapper">
            <template #indicator>
              <c-image custom-style="width: 100%; height: 100%" :src="buildingMark" mode="aspectFit" />
            </template>
          </c-loading>
        </view>
      </c-example-panel>
      <c-example-panel desc="图标+横向文字" padding>
        <view class="loading-container-flex">
          <c-loading v-if="!skylineRender" theme="circular" size="40rpx" text="加载中..." t-class="wrapper" />
          <c-loading theme="spinner" size="40rpx" text="加载中..." inherit-color t-class="wrapper" />
        </view>
      </c-example-panel>
      <c-example-panel desc="图标+竖向文字" padding>
        <view class="box">
          <c-loading :theme="skylineRender ? 'spinner' : 'circular'" size="40rpx" text="加载中" layout="vertical"
            t-class="wrapper" />
          <c-loading theme="spinner" size="40rpx" text="加载中" layout="vertical" t-class="wrapper" />
        </view>
      </c-example-panel>
      <c-example-panel desc="图标+横向文字" padding>
        <view>
          <c-loading :indicator="false" text="加载中..." />
        </view>
      </c-example-panel>
    </view>
    <view class="pilot">
      <c-message ref="t-message" />
      <c-button custom-style="margin-bottom: 16px;" theme="primary" variant="outline" size="large" block
        @click="showCloseMessage">
        带关闭的通知
      </c-button>

      <c-button custom-style="margin-bottom: 16px;" theme="primary" variant="outline" size="large" block
        @click="showScrollMessage">
        可滚动的通知
      </c-button>
      <c-button custom-style="margin-bottom: 16px;" theme="primary" variant="outline" size="large" block
        @click="showSuccessMessage">
        成功通知
      </c-button>

      <c-button custom-style="margin-bottom: 16px;" theme="primary" variant="outline" size="large" block
        @click="showWarnMessage">
        警示通知
      </c-button>

      <c-button custom-style="margin-bottom: 16px;" theme="primary" variant="outline" size="large" block
        @click="showErrorMessage">
        错误通知
      </c-button>

    </view>
    <view class="pilot">
      <c-notice-bar :visible="visible" :suffix-icon="{ name: 'close', ariaLabel: '关闭公告', ariaRole: 'button' }"
        content="这是一条普通的通知信息" @click="click" />
      <c-notice-bar :visible="visible" suffix-icon="chevron-right" @click="click_notice">
        <template #content>
          <view class="inline"> 这是一条普通的通知信息 </view>
        </template>
        <template #operation>
          <c-link content="详情" theme="primary" :underline="false" :navigator-props="navigatorProps" />
        </template>
      </c-notice-bar>
      <c-notice-bar :visible="true" theme="success" content="成功状态公告栏成功状态公告栏" />
      <c-notice-bar :visible="true" theme="warning" content="警示状态公告栏警示状态公告栏" />
      <c-notice-bar :visible="true" theme="error" content="错误状态公告栏错误状态公告栏" />
      <c-notice-bar :visible="visible" :prefix-icon="false" :marquee="marquee1" content="提示文字描述提示文字描述提示文字描述提示文字描述文" />

      <c-notice-bar :visible="visible" :marquee="marquee2" content="提示文字描述提示文字描述提示文字描述提示文字描述文" />

      <c-notice-bar :visible="true" direction="vertical" :interval="3000" :content="content" prefix-icon="sound"
        @click="click_notice" />
    </view>
    <view class="pilot">
      <view>
        <c-overlay :visible="visible_overlay" :duration="500" @click="handleOverlayClick" />
        <c-button block size="large" theme="primary" variant="outline" @click="handleClick"> 基础用法 </c-button>
        <c-example-panel title="嵌套弹层" padding>
          <c-button block variant="outline" content="查看叠层示例" @click="openStacked" />
        </c-example-panel>
      </view>
    </view>
    <view class="pilot">
      <view class="row">
        <view class="popover-example__content">
          <c-popover :visible="visible_popover.dark" placement="top" theme="dark" content="弹出气泡内容" data-target="dark"
            @update:visible="(e) => (visible_popover.dark = e)">
            <c-button class="popover-example__button" t-class="button-width--small" theme="primary" variant="outline"
              size="large" data-target="dark" @click="showPopover('dark')">
              深色
            </c-button>
          </c-popover>
        </view>
        <view class="popover-example__content">
          <c-popover :visible="visible_popover.light" placement="top" theme="light" content="弹出气泡内容" data-target="light"
            @update:visible="(e) => (visible_popover.light = e)">
            <c-button class="popover-example__button" t-class="button-width--small" theme="primary" variant="outline"
              size="large" data-target="light" @click="showPopover('light')">
              浅色
            </c-button>
          </c-popover>
        </view>
        <view class="popover-example__content">
          <c-popover :visible="visible_popover.brand" placement="top" theme="brand" content="弹出气泡内容" data-target="brand"
            @update:visible="(e) => (visible_popover.brand = e)">
            <c-button class="popover-example__button" t-class="button-width--small" theme="primary" variant="outline"
              size="large" data-target="brand" @click="showPopover('brand')">
              品牌色
            </c-button>
          </c-popover>
        </view>
      </view>
      <view class="row" style="margin-top: 32rpx">
        <view class="popover-example__content">
          <c-popover :visible="visible_popover.success" placement="bottom" theme="success" content="弹出气泡内容"
            data-target="success" @update:visible="(e) => (visible_popover.success = e)">
            <c-button class="popover-example__button" t-class="button-width--small" theme="primary" variant="outline"
              size="large" data-target="success" @click="showPopover('success')">
              成功色
            </c-button>
          </c-popover>
        </view>
        <view class="popover-example__content">
          <c-popover :visible="visible_popover.warning" placement="left" theme="warning" content="弹出气泡内容"
            data-target="warning" @update:visible="(e) => (visible_popover.warning = e)">
            <c-button class="popover-example__button" t-class="button-width--small" theme="primary" variant="outline"
              size="large" data-target="warning" @click="showPopover('warning')">
              警告色
            </c-button>
          </c-popover>
        </view>
        <view class="popover-example__content">
          <c-popover :visible="visible_popover.error" placement="right" theme="error" content="弹出气泡内容"
            data-target="error" @update:visible="(e) => (visible_popover.error = e)">
            <c-button class="popover-example__button" t-class="button-width--small" theme="primary" variant="outline"
              size="large" data-target="error" @click="showPopover('error')">
              错误色
            </c-button>
          </c-popover>
        </view>
      </view>
    </view>
    <view class="pilot">
      <view>
        <c-popup v-model:visible="bottomPopupVisible" placement="bottom">
          <view class="block">
            <view class="header">
              <view class="btn btn--cancel" aria-role="button" @click="bottomPopupVisible = false"> 取消 </view>
              <view class="title"> 标题文字 </view>
              <view class="btn btn--confirm" aria-role="button" @click="bottomPopupVisible = false"> 确定 </view>
            </view>
          </view>
        </c-popup>

        <c-button block size="large" variant="outline" theme="primary" @click="bottomPopupVisible = true">
          底部弹出层-带标题及操作
        </c-button>
      </view>
      <view>
        <c-popup v-model:visible="centerPopupVisible" placement="center">
          <view class="block_content">
            <c-icon name="close-circle" :custom-style="closeIconCustomStyle" size="64rpx" color="#fff"
              @click="centerPopupVisible = false" />
          </view>
        </c-popup>
        <c-button block size="large" variant="outline" theme="primary" custom-style="margin-top: 32rpx"
          @click="centerPopupVisible = true">
          居中弹出层-带自定义关闭按钮
        </c-button>
      </view>
    </view>
    <view class="pilot">
      <c-button @click="onClickTo()">下拉刷新</c-button>
    </view>
    <view class="pilot">
      <view class="swipe-example">
        <c-swipe-cell :right="right" :left="left" @click="onActionClick">
          <c-cell title="左右滑操作" note="辅助信息" :bordered="false" />
        </c-swipe-cell>
      </view>
      <view>
        <c-swipe-cell :right="right" opened @click="onActionClick">
          <c-cell title="左滑-带图标文本双操作" note="辅助信息" :bordered="false" />
        </c-swipe-cell>

        <c-swipe-cell :right="rightIcon">
          <c-cell title="左滑-仅带图标双操作" note="辅助信息" :bordered="false" />
        </c-swipe-cell>

        <c-swipe-cell>
          <c-cell :bordered="false" title="左滑大列表-仅带图标双操作" description="一段很长很长的内容文字" note="辅助信息">
            <template #image>
              <image class="swipe-cell-wordmark" :src="wordmarkUrl" mode="aspectFit" />
            </template>
          </c-cell>
          <template #right>
            <view class="btn-wrapper">
              <view class="btn edit-btn column" @click="onEdit">
                <c-icon t-class="padding-bottom" name="edit" size="32rpx" />
                编辑
              </view>
              <view class="btn delete-btn column" @click="onDelete">
                <c-icon t-class="padding-bottom" name="delete" size="32rpx" />
                删除
              </view>
            </view>
          </template>
        </c-swipe-cell>
      </view>
    </view>
    <view class="pilot">
      <c-toast ref="t-toast" />
      <view class="box">
        <c-button size="large" variant="outline" theme="primary" block @click="showText"> 纯文本 </c-button>
        <c-button size="large" variant="outline" theme="primary" block @click="showMultiText"> 多行文字 </c-button>
        <c-button size="large" variant="outline" theme="primary" block @click="showHorizontalText"> 带横向图标 </c-button>
        <c-button size="large" variant="outline" theme="primary" block @click="showVerticalText"> 带竖向图标 </c-button>
        <c-button v-if="!skylineRender" size="large" variant="outline" theme="primary" block @click="showLoading">
          加载状态
        </c-button>
      </view>
      <view class="box">
        <c-button theme="primary" size="large" variant="outline" block @click="showSuccessToast"> 成功提示 </c-button>
        <c-button theme="primary" size="large" variant="outline" block @click="showWarningToast"> 警告提示 </c-button>
        <c-button theme="primary" size="large" variant="outline" block @click="showErrorToast"> 错误提示 </c-button>
      </view>
    </view>
    <view class="pilot">

    </view>
  </MobileShell>
</template>

<style lang="less" scoped>
.pilot {
  padding: 10px;
  background: white;
  border: 1px solid #e5e6eb;
  border-radius: 8px;
}

// dialog对话框
.wrapper {
  margin-bottom: 32rpx;
}

.dialog-image {
  width: 100%;
  height: 160px;
}

.image-host {
  display: block;
  margin-top: 48rpx;
}

.dropdown-example {
  position: relative;
  z-index: 1;
  --td-dropdown-body-max-height: min(560rpx, 50vh);
}

// 菜单栏本身已相对定位，覆盖组件打开时写入的视口坐标。
.dropdown-example :deep(.t-dropdown-item) {
  position: absolute;
  top: 100% !important;
  bottom: auto;
  height: 100vh;
  overflow: visible;
}

.dropdown-example :deep(.t-dropdown-item__mask) {
  position: absolute;
  top: auto;
  bottom: calc(100% + var(--td-dropdown-menu-height, 96rpx));
  width: 100%;
  height: 100vh !important;
}

// 单独裁剪 Popup 的进出动画，上方遮罩仍可接收点击。
.dropdown-example :deep(.t-dropdown-item > view:last-child),
.dropdown-example :deep(.t-dropdown-item > t-popup) {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

/* #ifdef H5 */
.dropdown-example :deep(.t-dropdown-item__scroll .uni-scroll-view) {
  overscroll-behavior-y: contain;
}
/* #endif */

// loading加载
.loading-container-flex {
  display: flex;
  align-items: center;
}

:deep(.wrapper) {
  margin-right: 40px;
}

// popup弹出层
.block_content {
  position: relative;
  width: 240px;
  height: 240px;
  background: var(--td-bg-color-container);
  border-radius: 16rpx;
}

.block {
  width: 100vw;
  height: 240px;
  background: var(--td-bg-color-container);
  border-top-left-radius: 16rpx;
  border-top-right-radius: 16rpx;

  .header {
    display: flex;
    align-items: center;
    height: 116rpx;
  }

  .title {
    flex: 1;
    text-align: center;
    font-weight: 600;
    font-size: 36rpx;
    color: var(--td-text-color-primary);
  }

  .btn {
    display: flex;
    flex: none;
    align-items: center;
    height: 100%;
    padding: 0 32rpx;
    font-size: 32rpx;
    white-space: nowrap;
  }

  .btn--cancel {
    color: var(--td-text-color-secondary);
  }

  .btn--confirm {
    color: #0052d9;
  }
}

// swipecell滑动操作
.swipe-example :deep(.btn) {
  box-sizing: border-box;
  width: 120rpx;
  color: white;
}

.swipe-example :deep(.favor-btn) {
  background-color: var(--td-brand-color, #0052d9);
}

.swipe-example :deep(.delete-btn) {
  background-color: #e34d59;
}

:deep(.btn-wrapper) {
  display: flex;
  height: 100%;
}

:deep(.swipe-cell-wordmark) {
  display: block;
  width: 160rpx;
  height: 96rpx;
}

:deep(.t-swipe-cell .btn) {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  width: 120rpx;
  height: 100%;
  color: white;
}

:deep(.delete-btn) {
  background-color: #e34d59;
}

:deep(.edit-btn) {
  background-color: #ed7b2f;
}

:deep(.favor-btn) {
  background-color: var(--td-brand-color, #0052d9);
}

:deep(.column) {
  flex-direction: column;
}

:deep(.padding-bottom) {
  padding-bottom: 8rpx;
}
</style>
