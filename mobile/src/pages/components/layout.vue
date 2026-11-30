<script setup lang="ts">
import MobileShell from '../../components/MobileShell.vue'
import { onMounted, ref } from 'vue';
import {
  CButton, CLoading, CDivider, CFab, CIcon, CCol, CRow, CLink, CParagraph, CText
  , ExcelIcon, WordIcon, PdfIcon, PptIcon, ZipIcon, Mp4Icon, Mp3Icon, ImageIcon, MarkdownIcon
  ,
} from '@chengjian/foundation-uniapp';
import type { CFabProps, CParagraphProps, CTextProps, FileIconProps } from '@chengjian/foundation-uniapp';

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
</script>

<template>
  <MobileShell current="layout">
    <view class="pilot">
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
          <c-col span="8" t-class="dark"> col-8 </c-col>
          <c-col span="8" t-class="light"> col-8 </c-col>
          <c-col span="8" t-class="dark"> col-8 </c-col>
        </c-row>

        <c-row>
          <c-col span="4" t-class="dark"> col-4 </c-col>
          <c-col span="16" offset="4" t-class="light"> col-16 col-offset-4 </c-col>
        </c-row>

        <c-row>
          <c-col offset="12" span="12" t-class="dark"> col-12 col-offset-12 </c-col>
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

    </view>
  </MobileShell>
</template>

<style lang="less" scoped>
@import '@chengjian/foundation-uniapp/examples/icon/gallery.css';
@import '@chengjian/foundation-uniapp/examples/typography/paragraph.less';
@import '@chengjian/foundation-uniapp/examples/typography/paragraph.less';
@import '@chengjian/foundation-uniapp/examples/icon/gallery.css';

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

.dark {
  background-color: #0052d9;
}

.light {
  background-color: #366ef4;
}

.dark,
.light {
  background-clip: content-box;
  color: #fff;
  font-size: 28rpx;
  line-height: 96rpx;
  margin-bottom: 32rpx;
  text-align: center;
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
</style>
