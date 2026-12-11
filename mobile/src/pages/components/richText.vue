<script setup lang="ts">
import { ref } from 'vue';
import {
  CDocumentRichText,
  type CDocumentRichTextAttachmentAccess,
  type CDocumentRichTextFile,
  type CDocumentRichTextMediaResolver,
  type CDocumentRichTextProps,
} from '@chengjian/foundation-uniapp';
import photo from '@chengjian/foundation-uniapp/examples/assets/rich-demo.png';
import video from '@chengjian/foundation-uniapp/examples/assets/rich-document.mp4';

const exampleHtml = [
  '<h1>现场交接记录</h1>',
  '<p>今日完成现场复核。交接时请核对以下事项。</p>',
  '<blockquote><p>先核对记录，再确认交接。</p></blockquote>',
  '<table><tbody><tr><th>检查项目</th><th>状态</th></tr>',
  '<tr><td>现场复核</td><td>已完成</td></tr></tbody></table>',
  '<p><img src="sample-image" alt="现场示意图" width="50%"></p>',
  '<video src="sample-video" width="50%" controls></video>',
  '<p><a href="https://www.umodoc.com/">文档来源</a></p>',
].join('');
const html = ref(exampleHtml);

const members = [
  { id: 'lin-yue', label: '林悦', description: '现场复核' },
  { id: 'chen-zhi-xing', label: '陈知行', description: '项目交接' },
];
const insertOptions: CDocumentRichTextProps['insertOptions'] = {
  queryMentions: async query => ({
    items: members.filter(item => (item.label + item.description).includes(query.trim())),
  }),
};

// Files and their references belong to this mounted example.
const assets = new Map<string, CDocumentRichTextFile>();
function addAsset(file: CDocumentRichTextFile) {
  const id = 'asset-' + (assets.size + 1);
  assets.set(id, file);
  return id;
}
function getAsset(id: string) {
  const file = assets.get(id);
  if (!file) throw new Error('当前页面找不到该文件');
  return file;
}

const attachmentAccess: CDocumentRichTextAttachmentAccess = {
  async download(file, signal) {
    // #ifdef H5
    if (signal.aborted) return;
    const blob = getAsset(file.ref);
    if ('path' in blob) throw new Error('该文件属于微信临时文件');
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    // #endif
  },
};
function openWeb(url: string) {
  // #ifdef H5
  window.open(url, '_blank', 'noopener,noreferrer');
  // #endif
}

const uploadMedia: CDocumentRichTextProps['uploadMedia'] = async (_kind, file) => addAsset(file);
const uploadFile: CDocumentRichTextProps['uploadFile'] = async file => ({
  kind: 'file',
  ref: addAsset(file),
  name: file.name,
  mime: file.type?.includes('/') ? file.type : 'application/octet-stream',
  size: file.size,
});

const status = ref('');
function leaveDocument() {
  if (getCurrentPages().length > 1) {
    uni.navigateBack();
  } else {
    uni.showToast({ title: '当前为独立预览首页', icon: 'none' });
  }
}
const resolveMedia: CDocumentRichTextMediaResolver = async source => {
  if (source.startsWith('asset-')) {
    const file = getAsset(source);
    if ('path' in file) return file.path;
    // #ifdef H5
    const local = URL.createObjectURL(file);
    return { url: local, release: () => URL.revokeObjectURL(local) };
    // #endif
    throw new Error('无法读取该临时文件');
  }
  const url = source === 'sample-image' ? photo : source === 'sample-video' ? video : source;
  // #ifdef H5
  if (url.startsWith('data:')) {
    const response = await fetch(url);
    const objectUrl = URL.createObjectURL(await response.blob());
    return { url: objectUrl, release: () => URL.revokeObjectURL(objectUrl) };
  }
  // #endif
  return url;
};
</script>

<template>
  <view class="document-example">
    <c-document-rich-text
      v-model="html"
      title="现场交接记录"
      identity-key="handover"
      :resolve-media="resolveMedia"
      :upload-media="uploadMedia"
      :upload-file="uploadFile"
      :insert-options="insertOptions"
      :attachment-access="attachmentAccess"
      :open-web="openWeb"
      @saved="status = '已保存到当前页'"
      @link="status = $event.href"
      @back="leaveDocument"
    />
    <text v-if="status" class="document-example__status">{{ status }}</text>
  </view>
</template>

<style scoped>
.document-example {
  min-height: calc(100vh - var(--window-top, 0px));
  background: #f2f6fc;
}
.document-example__status {
  display: block;
  padding: 8px 16px;
  color: #52637b;
  overflow-wrap: anywhere;
}
</style>
