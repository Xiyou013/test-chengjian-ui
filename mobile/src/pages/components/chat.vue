<script setup lang="ts">
import MobileShell from '../../components/MobileShell.vue'
import {
  computed, onBeforeUnmount, onMounted, watch, reactive, toRefs, getCurrentInstance, nextTick
  , ref
} from 'vue';
import {
  Toast, CToast, CButton, CIcon, WordIcon, ExcelIcon, PdfIcon, PptIcon, Mp4Icon, ImageIcon
  , CExampleHeader, CExamplePanel
} from '@chengjian/foundation-uniapp';
import {
  CAttachments, CChatActionbar, CChatContent, CChatList, CChatMessage, CChatRecord, CChatSender,
  getChatNavigationBarHeight, CChatMarkdown, CChatThinking, CChatLoading,
} from '@chengjian/foundation-uniapp-chat';
import type {
  CChatSenderProps, CChatActionbarProps, CChatMessageProps, ChatMessageContent, CChatMessageData
  , CAttachmentsProps, FileItem, CChatListProps, CChatRecordProps, CChatMarkdownProps
  , CChatThinkingProps, CChatContentProps 
} from '@chengjian/foundation-uniapp-chat';
import demoImage from '@chengjian/foundation-uniapp/examples/assets/autocomplete-wordmark.png';

// chatlist对话列表
interface StreamOptions {
  success(chunk: string): void;
  complete(): void;
  delay?: number;
}
const instance = getCurrentInstance();
interface ExampleMessage {
  key: string;
  avatar?: string;
  name?: string;
  datetime?: string;
  message: Omit<CChatMessageData, 'content'> & { content: (ChatMessageContent & { status?: string })[] };
  chatContentProps?: CChatMessageProps['chatContentProps'];
}
const props = withDefaults(defineProps<{ isActive?: boolean }>(), {
  isActive: true,
});
let uniqueId = 0;
const getUniqueKey = () => {
  uniqueId += 1;
  return `key-${uniqueId}`;
};
const makeAssistantMessage = (): ExampleMessage => ({
  avatar: demoImage,
  chatContentProps: {
    thinking: {
      animation: 'gradient',
      collapsed: false,
    },
  },
  key: getUniqueKey(),
  message: {
    role: 'assistant',
    content: [
      {
        type: 'thinking',
        status: 'complete',
        data: {
          title: '思考中',
          text: '',
        },
      },
    ],
  },
});
const mockData1 =
  '嗯，用户问的是南极的自动提款机叫什么名字。这个问题有点有趣，因为南极是一个极端寒冷的地方，而且大部分地区都是无人居住的科研站。\n';
const mockData2 =
  '\n\n南极的自动提款机并没有一个特定的专属名称，但历史上确实有一台ATM机曾短暂存在于南极的**麦克默多站**（McMurdo Station）。这台ATM由美国**富兰克林国家银行**（Wells Fargo）于1998年安装，主要供驻扎在该站的科研人员使用。不过，由于南极的极端环境和极低的人口密度，这台ATM机并未长期运行，最终被移除。\n\n**背景补充：**\n- **麦克默多站**是美国在南极最大的科研基地，夏季人口可达约1,000人，冬季约200人。\n- 该ATM机更多是作为一种象征性服务存在，实际使用频率极低，因为南极科考人员通常依靠预支资金或电子支付。\n- 目前南极已无长期运行的ATM机，现代科考站更多依赖非现金交易方式。\n\n南极作为非主权领土，其基础设施以科研和生活支持为主，商业金融服务非常有限。若有类似设施，通常是临时或实验性质的。';
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const fetchStream = async (str: string, options: StreamOptions) => {
  const { success, complete, delay = 100 } = options;
  const run = streamVersion;
  const arr = str.split('');
  for (let i = 0; i < arr.length; i += 1) {
    // eslint-disable-next-line no-await-in-loop
    await sleep(delay);
    if (run !== streamVersion) return;
    success(arr[i]);
  }
  complete();
};
const state = reactive({
  chatList: [
    {
      avatar: demoImage,
      chatContentProps: {
        thinking: {
          animation: 'gradient',
          collapsed: false,
        },
      },
      key: getUniqueKey(),
      message: {
        status: 'complete',
        role: 'assistant',
        content: [
          {
            type: 'text',
            data: '它叫 McMurdo Station ATM，是美国富国银行安装在南极洲最大科学中心麦克默多站的一台自动提款机。',
          },
        ],
      },
    },
    {
      message: {
        role: 'user',
        content: [
          {
            type: 'text',
            data: '牛顿第一定律是否适用于所有参考系？',
          },
        ],
      },
      key: getUniqueKey(),
    },
  ] as ExampleMessage[],
  value: '',
  loading: false,
  contentHeight: '100vh',
  activePopoverId: '',
  longPressPosition: null as { x: number; y: number } | null,
});
const { chatList, value, loading, contentHeight, longPressPosition } = toRefs(state);
const renderPresets: NonNullable<CChatSenderProps['renderPresets']> = [
  {
    name: 'send',
    type: 'icon',
  },
];
const disabled = false;
function attached() {
  /**
   * 计算内容区域高度
   * 生成CSS calc表达式：calc(100vh - 96rpx - 导航高度 - 底部安全区域高度)
   */
  try {
    // 获取当前的导航栏高度和安全区域高度
    const navigationBarHeight = getChatNavigationBarHeight() || 0;
    // 生成CSS calc表达式字符串
    const contentHeight = `calc(100vh - 96rpx - ${navigationBarHeight}px)`;
    state.contentHeight = contentHeight;
    console.log('内容区域高度CSS表达式:', contentHeight);
  } catch (error) {
    console.log('CatchClause', error);
    console.log('CatchClause', error);
    console.error('生成内容高度表达式失败:', error);
    state.contentHeight = 'calc(100vh - 96rpx)';
  }
}
function onSend(e: Parameters<NonNullable<CChatSenderProps['onSend']>>[0]) {
  const { value } = e;
  if (!value || value.trim() === '') {
    return;
  }
  // 创建用户消息对象
  const userMessage: ExampleMessage = {
    key: getUniqueKey(),
    message: {
      role: 'user',
      content: [
        {
          type: 'text',
          data: value.trim(),
        },
      ],
    },
  };
  // 将用户消息插入到chatList的开头（因为reverse为true，所以用unshift）
  state.chatList = [userMessage, ...state.chatList];
  state.value = ''; // 清空输入框
  // 模拟助手回复（可选）
  simulateAssistantReply();
}
function onStop() {
  streamVersion += 1;
  console.log('停止发送');
  state.loading = false;
}
function onFocus() {
  console.log('输入框聚焦');
}
function getCurrentTime() {
  const now = new Date();
  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}
let streamVersion = 0;
onBeforeUnmount(() => {
  streamVersion += 1;
  cancelPendingSend()
});
function simulateAssistantReply() {
  const version = ++streamVersion;
  state.loading = true;
  const assistantMessage = makeAssistantMessage();
  state.chatList = [assistantMessage, ...state.chatList];
  nextTick(async () => {
    if (version !== streamVersion) return;
    await fetchStream(mockData1, {
      success(result) {
        if (!state.loading || version !== streamVersion) {
          return;
        }
        const thought = state.chatList[0].message.content[0];
        if (thought.type === 'thinking') thought.data.text += result;
      },
      complete() {
        const thought = state.chatList[0].message.content[0];
        if (thought.type === 'thinking') thought.data.title = '思考完成';
        const thinking = state.chatList[0].chatContentProps?.thinking;
        if (thinking) thinking.collapsed = true;
      },
    });
    if (!state.loading || version !== streamVersion) {
      return;
    }
    state.chatList[0].message.content.push({
      type: 'markdown',
      data: '',
    });
    await fetchStream(mockData2, {
      success(result) {
        if (!state.loading || version !== streamVersion) {
          return;
        }
        const part = state.chatList[0].message.content[1];
        if (part.type === 'markdown' || part.type === 'text') part.data += result;
      },
      complete() {
        state.chatList[0].message.status = 'complete';
        state.loading = false;
      },
    });
  });
}
function handleAction(e: Parameters<NonNullable<CChatActionbarProps['onActions']>>[0]) {
  const { name, active, data } = e;
  let message = '';
  switch (name) {
    case 'replay':
      message = '重新生成';
      break;
    case 'copy':
      console.log(data);
      message = '复制成功';
      break;
    case 'good':
      message = active ? '点赞成功' : '取消点赞';
      break;
    case 'bad':
      message = active ? '点踩成功' : '取消点踩';
      break;
    case 'share':
      message = '分享功能';
      break;
    default:
      message = `执行了${name}操作`;
  }
  Toast({
    context: instance?.proxy ?? undefined,
    selector: '#t-toast',
    message,
    theme: 'success',
  });
}
function showPopover(e: Parameters<NonNullable<CChatMessageProps['onMessageLongpress']>>[0]) {
  const { id, longPressPosition } = e;
  let role = '';
  state.chatList.forEach((item) => {
    if (item.key === id) {
      role = item.message.role;
    }
  });
  // 仅当 role 为 user 时才显示 popover
  if (role !== 'user') {
    return;
  }
  state.activePopoverId = id;
  state.longPressPosition = longPressPosition;
}
function handlePopoverAction(e: Parameters<NonNullable<CChatActionbarProps['onActions']>>[0]) {
  e.chatId = state.activePopoverId;
  handleAction(e);
}
onMounted(() => {
  // 处理小程序 attached 生命周期
  attached();
  // chatthinking思考过程
  attached_think();
  // chatrecord对话记录
  calculateContentHeight();
});
watch(
  () => props.isActive,
  (v) => {
    state.value = v ? '南极的自动提款机叫什么名字' : ''; // 输入框的值
  },
  { immediate: true },
);
defineExpose({ getCurrentTime, toggleDisabled, toggleLoading, clearInput, scrollToBottom, replayTyping, onStop_think, toggleThinking, resetThinking, onAdd });


// chatsender对话输入
const state_sender = reactive({
  value_sender: '',
  loading_sender: false,
  disabled_sender: false,
  visible: true,
  attachmentsProps: {
    items: [
      {
        fileType: 'image',
        name: '图片1.png',
        url: demoImage,
        mode: 'aspectFit',
      },
      {
        fileType: 'pdf',
        name: '文档.pdf',
        url: 'https://example.com/document.pdf',
        size: 3072,
        status: 'pending',
      },
    ],
    removable: true,
    imageViewer: true,
  } as CAttachmentsProps & { items: FileItem[] },
  deepThinkActive: false,
  netSearchActive: false,
});
const { value_sender, loading_sender, disabled_sender, visible, attachmentsProps, deepThinkActive, netSearchActive } = toRefs(state_sender);
const placeholder = '请输入消息...';
const textareaProps = {
  autosize: {
    maxHeight: 264,
    minHeight: 48, // 设置为0时，用自动计算height的高度
  }, // 默认为false
};
const renderPresets_sender: NonNullable<CChatSenderProps['renderPresets']> = [
  {
    name: 'upload',
    presets: ['uploadCamera', 'uploadImage', 'uploadAttachment'],
    status: '',
  },
  {
    name: 'send',
    type: 'icon',
  },
];
let sendTimer: ReturnType<typeof setTimeout> | undefined;
function cancelPendingSend() {
  if (sendTimer !== undefined) clearTimeout(sendTimer);
  sendTimer = undefined;
}
// onBeforeUnmount(cancelPendingSend);
function onSend_sender(e: Parameters<NonNullable<CChatSenderProps['onSend']>>[0]) {
  const { value } = e;
  console.log('发送消息:', value);
  if (!value.trim()) {
    uni.showToast({
      title: '请输入消息内容',
      icon: 'none',
    });
    return;
  }
  // 模拟发送状态
  state_sender.loading_sender = true;
  cancelPendingSend();
  sendTimer = setTimeout(() => {
    sendTimer = undefined;
    if (state_sender.loading_sender) {
      state_sender.loading_sender = false;
      state_sender.value_sender = ''; // 清空输入框

      uni.showToast({
        title: '发送成功',
        icon: 'success',
      });
    }
  }, 3000);
}
function onStop_sender(e: Parameters<NonNullable<CChatSenderProps['onStop']>>[0]) {
  cancelPendingSend();
  const { value } = e;
  console.log('停止发送:', value);
  state_sender.loading_sender = false;

  uni.showToast({
    title: '已停止发送',
    icon: 'none',
  });
}
function onFocus_sender(e: Parameters<NonNullable<CChatSenderProps['onFocus']>>[0]) {
  const { value, context } = e;
  console.log('输入框聚焦:', value, context);
}
function onBlur(e: Parameters<NonNullable<CChatSenderProps['onBlur']>>[0]) {
  const { value, context } = e;
  console.log('输入框失焦:', value, context);
}
function onChange(e: Parameters<NonNullable<CChatSenderProps['onChange']>>[0]) {
  const { value } = e;
  console.log('输入内容变化:', value);

  state_sender.value_sender = value;
}
function onUploadClick() {
  console.log('点击上传按钮');
}
function onFileClick(e: Parameters<NonNullable<CChatSenderProps['onFileClick']>>[0]) {
  const { file } = e;
  console.log('点击文件:', file);
  uni.showToast({
    title: `点击了文件: ${file.name}`,
    icon: 'none',
  });
}
function onFileDelete(e: Parameters<NonNullable<CChatSenderProps['onFileDelete']>>[0]) {
  const { file } = e;
  console.log('删除文件:', file);
  uni.showToast({
    title: '文件删除成功',
    icon: 'success',
  });
}
function onFileChange(e: Parameters<NonNullable<CChatSenderProps['onFileChange']>>[0]) {
  const { files } = e;
  console.log('文件列表变化:', files);
  state_sender.attachmentsProps = {
    ...state_sender.attachmentsProps,
    items: files,
  };
}
function onFileSelect(e: Parameters<NonNullable<CChatSenderProps['onFileSelect']>>[0]) {
  const { name, files } = e;
  console.log('选择文件:', name, files);
  uni.showToast({
    title: `选择了${files.length}个文件`,
    icon: 'success',
  });
}
function onUpdateVisible(visible: Parameters<NonNullable<CChatSenderProps['onUpdateVisible']>>[0]) {
  state_sender.visible = visible;
}
function onKeyboardHeightChange(e: Parameters<NonNullable<CChatSenderProps['onKeyboardheightchange']>>[0]) {
  console.log('键盘高度变化:', e);
}
function toggleDisabled() {
  state_sender.disabled_sender = !state_sender.disabled_sender;
}
function toggleLoading() {
  state_sender.loading_sender = !state_sender.loading_sender;
}
function clearInput() {
  state_sender.value_sender = '';
}
function onDeepThinkTap() {
  state_sender.deepThinkActive = !state_sender.deepThinkActive;
}
function onNetSearchTap() {
  state_sender.netSearchActive = !state_sender.netSearchActive;
}
// defineExpose({ toggleDisabled, toggleLoading, clearInput });

// chatrecord对话记录
interface StreamOptions {
  success(chunk: string): void;
  complete(): void;
  delay?: number;
}
const instance_record = getCurrentInstance();
const listComponent = ref<{ scrollToBottom(): void } | null>(null);
const assistantAvatar = demoImage;
defineOptions({
  options: {
    styleIsolation: 'shared',
  },
});
const state_record = reactive({
  chatList_record: [
    {
      avatar: assistantAvatar,
      role: 'assistant',
      status: 'complete',
      content: [
        {
          type: 'text',
          data: '它叫 McMurdo Station ATM，是美国富国银行安装在南极洲最大科学中心麦克默多站的一台自动提款机。',
        },
      ],
      chatId: 'history-assistant',
      comment: '',
    },
    {
      role: 'user',
      content: [
        {
          type: 'text',
          data: '牛顿第一定律是否适用于所有参考系？',
        },
      ],
      chatId: 'history-user',
    },
  ] as CChatMessageData[],
  value_record: '',
  loading_record: false,
  contentHeight_record: '100vh',
  activePopoverId: '',
  longPressPosition: null as { x: number; y: number } | null,
  uniqueId: 0,
});
const { chatList_record, value_record, loading_record, contentHeight_record } = toRefs(state_record);
const renderPresets_record: NonNullable<CChatSenderProps['renderPresets']> = [{ name: 'send', type: 'icon' }];
const disabled_record = false;
const placeholder_record = '请输入内容';
function getUniqueKey_record() {
  state_record.uniqueId += 1;
  return `key-${state_record.uniqueId}`;
}
function calculateContentHeight() {
  try {
    const navigationBarHeight = getChatNavigationBarHeight() || 0;

    state_record.contentHeight_record = `calc(100vh - 96rpx - ${navigationBarHeight}px)`;
  } catch (error) {
    console.error('生成内容高度表达式失败:', error);
    state_record.contentHeight_record = 'calc(100vh - 96rpx)';
  }
}
function scrollToBottom() {
  const chatListComponent = listComponent.value;
  if (chatListComponent && typeof chatListComponent.scrollToBottom === 'function') {
    chatListComponent.scrollToBottom();
  }
}
function onScroll(e: Parameters<NonNullable<CChatListProps['onScroll']>>[0]) {
  console.log('监听滚动', e);
}
function handleRecognize(voiceMsg: Parameters<NonNullable<CChatRecordProps['onRecognize']>>[0]) {
  console.log('语音识别结果:', voiceMsg);
  if (voiceMsg.voiceText) {
    // 自动发送识别到的文本
    onSend_record({ value: voiceMsg.voiceText });
  }
}
function handleRecordError(err: Parameters<NonNullable<CChatRecordProps['onError']>>[0]) {
  console.error('语音识别错误:', err);
}
function onSend_record(e: { value: string }) {
  const value = e.value;
  if (!value || value.trim() === '') return;
  // 创建用户消息对象
  const userMessage: CChatMessageData = {
    role: 'user',
    content: [
      {
        type: 'text',
        data: value.trim(),
      },
    ],
    chatId: getUniqueKey_record(),
  };
  // 将用户消息插入到chatList的开头
  state_record.chatList_record = [userMessage, ...state_record.chatList_record];
  state_record.value_record = ''; // 清空输入框
  // 模拟助手回复
  simulateAssistantReply_record();
}
function onStop__record() {
  streamVersion_record += 1;
  state_record.loading_record = false;
  const reply = state_record.chatList_record[0];
  if (reply?.status === 'pending' || reply?.status === 'streaming') reply.status = 'stop';
}
let streamVersion_record = 0;
onBeforeUnmount(() => {
  streamVersion_record += 1;
});
function simulateAssistantReply_record() {
  const version = ++streamVersion_record;
  state_record.loading_record = true;
  const mockData = `南极的自动提款机并没有一个特定的专属名称，但历史上确实有一台ATM机曾短暂存在于南极的**麦克默多站**（McMurdo Station）。这台ATM由美国**富兰克林国家银行**（Wells Fargo）于1998年安装，主要供驻扎在该站的科研人员使用。不过，由于南极的极端环境和极低的人口密度，这台ATM机并未长期运行，最终被移除。

**背景补充：**
- **麦克默多站**是美国在南极最大的科研基地，夏季人口可达约1,000人，冬季约200人。
- 该ATM机更多是作为一种象征性服务存在，实际使用频率极低，因为南极科考人员通常依靠预支资金或电子支付。
- 目前南极已无长期运行的ATM机，现代科考站更多依赖非现金交易方式。

南极作为非主权领土，其基础设施以科研和生活支持为主，商业金融服务非常有限。若有类似设施，通常是临时或实验性质的。`;
  // 请求中
  const assistantMessage: CChatMessageData = {
    role: 'assistant',
    content: [
      {
        type: 'markdown',
        data: '',
      },
    ],
    avatar: assistantAvatar,
    status: 'pending',
    chatId: getUniqueKey_record(),
    comment: '',
  };
  state_record.chatList_record = [assistantMessage, ...state_record.chatList_record];
  nextTick(() => {
    if (version !== streamVersion_record) return;
    fetchStream_record(mockData, {
      success(result) {
        if (!state_record.loading_record || version !== streamVersion_record) return;
        state_record.chatList_record[0].status = 'streaming';
        const part = state_record.chatList_record[0].content[0];
        if (part.type === 'markdown' || part.type === 'text') part.data += result;
        state_record.chatList_record = [...state_record.chatList_record]; // 触发响应式更新
      },
      complete() {
        state_record.chatList_record[0].status = 'complete';
        state_record.loading_record = false;
        state_record.chatList_record = [...state_record.chatList_record]; // 触发响应式更新
      },
    });
  });
}
function fetchStream_record(str: string, options: StreamOptions) {
  const { success, complete, delay = 100 } = options;
  const run = streamVersion_record;
  const arr = str.split('');
  const stream = async () => {
    for (let i = 0; i < arr.length; i += 1) {
      await sleep_record(delay);
      if (run !== streamVersion_record) return;
      success(arr[i]);
    }
    complete();
  };
  stream();
}
function sleep_record(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
function handleAction_record(e: Parameters<NonNullable<CChatActionbarProps['onActions']>>[0]) {
  const { name, active, data, chatId } = e;
  let message = '';
  switch (name) {
    case 'replay':
      message = '重新生成';
      break;
    case 'copy':
      console.log(data);
      message = '复制成功';
      break;
    case 'good':
      message = active ? '点赞成功' : '取消点赞';
      break;
    case 'bad':
      message = active ? '点踩成功' : '取消点踩';
      break;
    case 'share':
      message = '分享功能';
      break;
    default:
      message = `执行了${name}操作`;
  }
  Toast({ context: instance?.proxy ?? undefined, message, theme: 'success' });
  if (name === 'good' || name === 'bad') {
    state_record.chatList_record.forEach((item) => {
      if (item.chatId === chatId) {
        item.comment = active ? name : '';
      }
    });
    state_record.chatList_record = [...state_record.chatList_record]; // 触发响应式更新
  }
}
function showPopover_record(e: Parameters<NonNullable<CChatMessageProps['onMessageLongpress']>>[0]) {
  const { id, longPressPosition } = e;
  let role = '';
  state_record.chatList_record.forEach((item) => {
    if (item.chatId === id) {
      role = item.role;
    }
  });
  // 仅当 role 为 user 时才显示 popover
  if (role !== 'user') {
    return;
  }
  state_record.activePopoverId = id;
  state_record.longPressPosition = longPressPosition;
}
function onClick(e: Parameters<NonNullable<CChatMarkdownProps['onClick']>>[0]) {
  const { node } = e;
  console.log('点击节点', node);
}
// onMounted(() => {
//   calculateContentHeight();
// });
// defineExpose({ scrollToBottom });

// chatmessage对话消息
const avatarStyle = {
  '--td-chat-message-avatar-width': '48px',
  '--td-chat-message-avatar-height': '16px',
  '--td-chat-message-avatar-border-radius': '0',
};
const message: CChatMessageData = {
  role: 'system',
  content: [
    {
      type: 'text',
      data: '牛顿第一定律是否适用于所有参考系？',
    },
  ],
};
const chatContentProps: CChatMessageProps['chatContentProps'] = {};
const filePlacements: NonNullable<CChatMessageProps['placement']>[] = ['left', 'right'];
const pic3: CChatMessageData = {
  role: 'user',
  content: [
    {
      type: 'attachment',
      data: [
        {
          fileType: 'image',
          name: 'autocomplete-wordmark.png',
          size: 272655,
          url: demoImage,
          width: 2172,
          // 图片实际宽度
          height: 724, // 图片实际高度
        },
      ],
    },
    {
      type: 'text',
      data: '分析以下',
    },
  ],
};
const fileMessage: CChatMessageData = {
  role: 'user',
  content: [
    {
      type: 'attachment',
      data: [
        {
          fileType: 'doc',
          name: 'word-file.doc',
          url: 'https://example.com/word-file.doc',
          size: 222859,
          status: 'success',
        },
        {
          fileType: 'excel',
          name: 'excel-file.xlsx',
          url: 'https://example.com/excel-file.xlsx',
          size: 222859,
          status: 'success',
        },
        {
          fileType: 'pdf',
          name: 'pdf-file.pdf',
          url: 'https://example.com/pdf-file.pdf',
          size: 222859,
          status: 'success',
        },
        {
          fileType: 'ppt',
          name: 'ppt-file.pptx',
          url: 'https://example.com/ppt-file.pptx',
          size: 222859,
          status: 'success',
        },
        {
          fileType: 'video',
          name: 'video-file.mp4',
          url: 'https://example.com/video-file.mp4',
          size: 222859,
          status: 'success',
        },
        {
          fileType: 'file',
          name: 'file',
          url: 'https://example.com/audio-file.mp3',
          size: 222859,
          status: 'success',
        },
      ],
    },
    {
      type: 'text',
      data: '不，牛顿第一定律并不适用于所有参考系。它只适用于惯性参考系。',
    },
  ],
};

// chatactionbar对话操作
const instance_actionbar = getCurrentInstance();
const comment: CChatActionbarProps['comment'] = 'good';
const content: CChatActionbarProps['content'] =
  '这是一段可以被复制的内容，支持markdown格式。\n\n**粗体文本**\n*斜体文本*\n\n- 列表项1\n- 列表项2';
function handleAction_actionbar(e: Parameters<NonNullable<CChatActionbarProps['onActions']>>[0]) {
  const { name, active, data } = e;
  let message = '';
  switch (name) {
    case 'replay':
      message = '重新生成';
      break;
    case 'copy':
      console.log(data);
      message = '复制成功';
      break;
    case 'good':
      message = active ? '点赞成功' : '取消点赞';
      break;
    case 'bad':
      message = active ? '点踩成功' : '取消点踩';
      break;
    case 'share':
      message = '分享功能';
      break;
    default:
      message = `执行了${name}操作`;
  }
  Toast({
    context: instance_actionbar?.proxy ?? undefined,
    selector: '#t-toast',
    message,
    theme: 'success',
  });
}

// chatmarkdown内容
const markdownData = `
\`\`\`ChengJian-登录表单.jsx
import { Form, Input, Button, Message } from 'chengjian-react';
const LoginForm = () => { const [loading, setLoading] = useState(false);
\`\`\`
`;
const markdownContent = markdownData;
function handleNodeTap(e: Parameters<NonNullable<CChatMarkdownProps['onClick']>>[0]) {
  const { node } = e;
  // 打印节点信息
  console.log('节点信息', node);
  // 图片节点预览
  if (node?.type === 'image' && node.href) {
    uni.previewImage({
      urls: [node.href],
      current: node.href,
    });
  }
}
const markdownData_table = `
| 左对齐     | 居中对齐 | 右对齐 | 内容 |
| :--------- | :------: | -----: | ----- |
| 单元格     |  单元格  | 单元格 | 单元格 |
| 长文本示例| 长文本示例长文本示例长文本示例 |   $100 | 文本内容 |
| 文本示例 | 文本内容 | $100 |  文本内容 |
`;
const markdownContent_table = markdownData_table;
function handleNodeTap_table(e: Parameters<NonNullable<CChatMarkdownProps['onClick']>>[0]) {
  const { node } = e;
  // 打印节点信息
  console.log('节点信息', node);
  // 图片节点预览
  if (node?.type === 'image' && node.href) {
    uni.previewImage({
      urls: [node.href],
      current: node.href,
    });
  }
}

// chatthinking思考过程
let typingTimer: ReturnType<typeof setTimeout> | undefined;
const state_think = reactive({
  collapsed: false,
  thinking: true,
  currentText: '',
  isTyping: true,
  content_think: {
    text: '',
    title: '思考过程',
  },
  status: 'pending' as CChatThinkingProps['status'],
  startTime: 0,
});
const { content_think, status, collapsed } = toRefs(state_think);
const status_thinking: CChatThinkingProps['status'] = 'pending';
function attached_think() {
  state_think.startTime = Date.now();

  startTyping();
}
function startTyping() {
  const fullText =
    '嗯，用户问牛顿第一定律是不是适用于所有参考系。首先，我得先回忆一下牛顿第一定律的内容。牛顿第一定律，也就是惯性定律，说物体在没有外力作用时会保持静止或匀速直线运动。也就是说， 保持原来的运动状态。';
  const typeSpeed = 50;
  let currentIndex = 0;
  const typeNextChar = () => {
    if (currentIndex <= fullText.length) {
      const currentText = fullText.substring(0, currentIndex);
      // 检查是否已经完成打字
      if (currentIndex === fullText.length) {
        const endTime = Date.now();
        const duration = Math.round((endTime - state_think.startTime) / 1000);
        state_think.currentText = currentText;
        state_think.content_think = {
          text: currentText,
          title: `已完成思考（耗时${duration}秒）`,
        };
        state_think.isTyping = false;
        state_think.status = 'complete';
        return; // 直接返回，不再继续执行
      }
      // 正常打字过程
      state_think.currentText = currentText;
      state_think.content_think = {
        text: currentText,
        title: '思考过程',
      };
      state_think.isTyping = currentIndex < fullText.length;
      if (currentIndex < fullText.length) {
        typingTimer = setTimeout(typeNextChar, typeSpeed);
      }
      currentIndex += 1;
    }
  };
  typeNextChar();
}
function replayTyping() {
  if (typingTimer) {
    clearTimeout(typingTimer);
  }
  state_think.currentText = '';
  state_think.content_think = {
    text: '',
    title: '思考过程',
  };
  state_think.isTyping = true;
  state_think.startTime = Date.now();
  startTyping();
}
function onStop_think() {
  console.log('停止思考');
  state_think.thinking = false;
  uni.showToast({
    title: '已停止思考',
    icon: 'success',
  });
}
function toggleThinking() {
  state_think.thinking = !state_think.thinking;
}
function resetThinking() {
  state_think.thinking = true;
  uni.showToast({
    title: '已重置',
    icon: 'success',
  });
}
function handleCollapsedChange(e: Parameters<NonNullable<CChatThinkingProps['onCollapsedChange']>>[0]) {
  console.log('展开状态变化:', e);
}
function onClickThink(params: any) {
  state_think.collapsed = !state_think.collapsed;
}
// onMounted(() => {
//   // 处理小程序 attached 生命周期
//   attached();
// });
onBeforeUnmount(() => {
  if (typingTimer) {
    clearTimeout(typingTimer);
  }
});
// defineExpose({ replayTyping, onStop, toggleThinking, resetThinking });
// watch(
//   () => state_think.status,
//   (val) => {
//     if (val === 'complete') {
//       state_think.collapsed = true;
//     }
//   },
// );

// attachments文件附件
const state_file = reactive({
  items: [
    {
      fileType: 'image',
      name: 'autocomplete-wordmark.png',
      url: demoImage,
      mode: 'aspectFit',
      size: 272655,
      status: 'success',
    }, {
      fileType: 'doc',
      name: 'word-file.doc',
      url: 'https://example.com/word-file.doc',
      size: 222859,
      status: 'success',
    },
    {
      fileType: 'excel',
      name: 'excel-file.xlsx',
      url: 'https://example.com/excel-file.xlsx',
      size: 222859,
      status: 'success',
    },
    {
      fileType: 'pdf',
      name: 'pdf-file.pdf',
      url: 'https://example.com/pdf-file.pdf',
      size: 222859,
      status: 'success',
    },
    {
      fileType: 'ppt',
      name: 'ppt-file.pptx',
      url: 'https://example.com/ppt-file.pptx',
      size: 222859,
      status: 'success',
    },
    {
      fileType: 'video',
      name: 'video-file.mp4',
      url: 'https://example.com/video-file.mp4',
      size: 222859,
      status: 'success',
    },
    {
      fileType: 'file',
      name: 'image-file.png',
      url: 'https://example.com/image-file.png',
      size: 272655,
      status: 'success',
    },
    {
      fileType: 'image',
      name: 'autocomplete-wordmark.png',
      url: demoImage,
      mode: 'aspectFit',
      size: 272655,
      status: 'pending',
    },
    {
      fileType: 'doc',
      name: 'word-file.doc',
      url: 'https://example.com/word-file.doc',
      size: 222859,
      status: 'pending',
    },
  ] as FileItem[],
});
const { items } = toRefs(state_file);
const pendingAttachments = computed(() => items.value.filter(item => item.status === 'pending'));
function onFileClick_file(e: Parameters<NonNullable<CAttachmentsProps['onFileClick']>>[0]) {
  const { item } = e;
  console.log('点击文件:', item);
  uni.showToast({
    title: `点击了${item.name}`,
    icon: 'none',
  });
}
function removeAttachment(item: FileItem) {
  state_file.items = state_file.items.filter(file => file !== item);
  uni.showToast({
    title: '删除成功',
    icon: 'success',
  });
}
function onAdd() {
  console.log('点击添加按钮');
  uni.showToast({
    title: '点击了添加按钮',
    icon: 'none',
  });
  // 模拟添加新文件
  const newFile: FileItem = {
    fileType: 'txt',
    name: `新文件${state_file.items.length + 1}.txt`,
    url: 'https://example.com/newfile.txt',
    size: 256,
    status: 'success',
  };

  state_file.items = [...state_file.items, newFile];
}
// defineExpose({ onAdd });

// chatcontents对话正文
let title = '# Markdown功能测试 (H1标题)';
// #ifdef APP-HARMONY
title = '# Markdown功能测试';
// #endif
const markdownData_content = `${title}

## 基础语法测试 (H2标题)

### 列表测试

- 无序列表项1
- 无序列表项2
    - 缩进列表项1（4个空格缩进）
    - 缩进列表项2（4个空格缩进）

1. 有序列表项1
2. 有序列表项2
    1. 缩进有序列表项1（4个空格缩进）
    2. 缩进有序列表项2（4个空格缩进）

### 代码块测试

\`\`\`javascript
// JavaScript 代码块
function greet(name) {
  console.log(\`Hello, \${name}!\`);
}
greet('Markdown');
\`\`\`

### 其他元素

> 引用文本块
> 多行引用内容

**加粗文字** _斜体文字_ ~~删除线~~

这是一个链接 [TDesign](https://tdesign.tencent.com)。
`;
const userContent: CChatContentProps['content'] = {
  type: 'text',
  data: '这是用户发送的普通文本内容',
};
const assistantContent: CChatContentProps['content'] = {
  type: 'markdown',
  data: markdownData_content,
};
function onClick_content(e: Parameters<NonNullable<CChatMarkdownProps['onClick']>>[0]) {
  const { node } = e;
  console.log('点击节点', node);
}
</script>

<template>
  <MobileShell current="chat">
    <!-- chatlist对话记录 -->
    <view class="pilot">
      <view class="chat-box" :style="'height: ' + contentHeight + ';'">
        <c-chat-list>
          <view v-for="(item, chatIndex) in chatList" :key="item.key"
            :class="{ 'chat-list-wordmark-message': item.avatar === demoImage }">
            <c-chat-message :chat-id="item.key" :avatar="item.avatar || ''" :name="item.name || ''"
              :datetime="item.datetime || ''" :content="item.message.content" :role="item.message.role"
              :placement="item.message.role === 'user' ? 'right' : 'left'" :chat-content-props="item.chatContentProps"
              @message-longpress="showPopover">
              <template #actionbar>
                <c-chat-actionbar v-if="
                  chatIndex !== chatList.length - 1 &&
                  item.message.status === 'complete' &&
                  item.message.role === 'assistant'
                " placement="end" @actions="handleAction" />
              </template>
            </c-chat-message>
          </view>
          <template #footer>
            <c-chat-sender v-model:value="value" :loading="loading" :disabled="disabled" :render-presets="renderPresets"
              :auto-rise-with-keyboard="true" @send="onSend" @stop="onStop" @focus="onFocus" />
          </template>
        </c-chat-list>
        <!-- 长按弹出操作栏 -->
        <c-chat-actionbar ref="popoverActionbar" class="popover-actionbar" placement="longpress"
          :long-press-position="longPressPosition" @actions="handlePopoverAction" />
      </view>
      <c-toast ref="t-toast" />
    </view>
    <!-- chatsender对话输入 -->
    <view class="pilot">
      <c-button variant="outline" @click="disabled_sender = !disabled_sender">
        {{ disabled_sender ? '启用输入框' : '禁用输入框' }}
      </c-button>
      <view :class="'demo-attachments-container ' + (visible ? 'show-upload-menu' : '')">
        <view class="chat-sender-demo-wrapper">
          <view class="chat-sender-height-limit">
            <view class="chat-sender-height-left-limit" />
            <view class="chat-sender-height-right-limit" />
          </view>
          <view class="chat-sender-placeholder"> 高度限制：最大高度为132px </view>
          <view class="chat-sender-wrapper" :style="visible ? 'bottom:32rpx;' : ''">
            <c-chat-sender :value="value_sender" :loading="loading_sender" :disabled="disabled_sender"
              :placeholder="placeholder" :textarea-props="textareaProps" :attachments-props="attachmentsProps"
              :render-presets="renderPresets_sender" :visible="visible" @send="onSend_sender" @stop="onStop_sender"
              @focus="onFocus_sender" @blur="onBlur" @change="onChange" @uploadClick="onUploadClick"
              @fileClick="onFileClick" @fileDelete="onFileDelete" @fileChange="onFileChange" @fileSelect="onFileSelect"
              @update:visible="onUpdateVisible" @keyboardheightchange="onKeyboardHeightChange">
              <template #footer-prefix>
                <view class="demo-footer-prefix">
                  <view :class="'deep-think-block ' + (deepThinkActive ? 'active' : '')" @click.stop="onDeepThinkTap">
                    <c-icon name="system-sum" size="36rpx" />
                    <text class="deep-think-text"> 深度思考 </text>
                  </view>
                  <view :class="'net-search-block ' + (netSearchActive ? 'active' : '')" @click.stop="onNetSearchTap">
                    <c-icon name="internet" size="36rpx" />
                  </view>
                </view>
              </template>
            </c-chat-sender>
          </view>
          <view v-if="!visible" class="demo-attachments-footer"> 内容由AI生成，仅供参考 </view>
        </view>
      </view>
    </view>
    <!-- chatrecord对话记录 -->
    <view class="pilot">
      <view class="chat-box chat-record-example" :style="{ height: contentHeight }">
        <c-chat-list ref="listComponent" @scroll="onScroll">
          <c-chat-message v-for="(item, index) in chatList_record" :key="item.chatId" :chat-id="item.chatId"
            :avatar="item.avatar || ''" :name="item.name || ''" :datetime="item.datetime || ''" :content="item.content"
            :role="item.role" :placement="item.role === 'user' ? 'right' : 'left'" :status="item.status || ''"
            @message-longpress="showPopover_record" @click="onClick">
            <template
              v-if="index !== chatList_record.length - 1 && item.status === 'complete' && item.role === 'assistant'"
              #actionbar>
              <c-chat-actionbar :id="'actionbar-' + item.chatId" :chat-id="item.chatId" :comment="item.comment"
                placement="end" @actions="handleAction_record" />
            </template>
          </c-chat-message>

          <template #footer>
            <c-chat-sender v-model:value="value_record" :loading="loading_record" :disabled="disabled_record"
              :auto-rise-with-keyboard="true" :render-presets="renderPresets_record" :allow-speech="true"
              :placeholder="placeholder_record" @send="onSend_record" @stop="onStop__record">
              <!-- 语音输入模式 -->
              <template #speech>
                <c-chat-record @recognize="handleRecognize" @error="handleRecordError">
                  <template #speechInput>
                    <view class="speech-slot-btn"> 按住说话 </view>
                  </template>
                  <template #speechNoAuth>
                    <view class="speech-btn-error"> 请授权麦克风权限 </view>
                  </template>
                </c-chat-record>
              </template>
            </c-chat-sender>
          </template>
        </c-chat-list>

        <c-toast ref="t-toast" />
      </view>
    </view>
    <!-- chatmessage对话消息 -->
    <view class="pilot">
      <view class="chat-example">
        <view class="chat-example-block">
          <c-chat-message datetime="16:38" name="张三" :content="message.content" :role="message.role" />
        </view>
        <view class="chat-example-block">
          <c-chat-message :avatar="demoImage" :custom-style="avatarStyle" datetime="16:38" name="ChengJianAI"
            :content="message.content" :role="message.role" />
        </view>
        <view class="chat-example-block">
          <c-chat-message :avatar="demoImage" :custom-style="avatarStyle" datetime="16:38" name="ChengJianAI"
            :content="message.content" :role="message.role" placement="right" />
        </view>
      </view>
      <view class="chat-example">
        <view class="chat-example-block">
          <c-chat-message :content="pic3.content" :role="pic3.role" placement="right"
            :chat-content-props="chatContentProps" />
        </view>
        <view class="chat-example-block">
          <view v-for="placement in filePlacements" :key="placement" class="chat-example-block">
            <c-chat-message :role="fileMessage.role" :placement="placement">
              <template #content>
                <block v-for="(content, contentIndex) in fileMessage.content" :key="contentIndex">
                  <block v-if="content.type === 'attachment'">
                    <c-attachments v-for="(item, fileIndex) in content.data" :key="item.url" :items="[item]"
                      :removable="false" :in-chat="true"
                      :custom-style="{ marginBottom: fileIndex < content.data.length - 1 ? '16rpx' : 0 }">
                      <template #file-icon>
                        <WordIcon v-if="item.fileType === 'doc'" size="48rpx" />
                        <ExcelIcon v-else-if="item.fileType === 'excel'" size="48rpx" />
                        <PdfIcon v-else-if="item.fileType === 'pdf'" size="48rpx" />
                        <PptIcon v-else-if="item.fileType === 'ppt'" size="48rpx" />
                        <Mp4Icon v-else-if="item.fileType === 'video'" size="48rpx" />
                        <ImageIcon v-else-if="item.fileType === 'file'" size="48rpx" />
                      </template>
                    </c-attachments>
                  </block>
                  <c-chat-content v-else-if="content.type === 'text'" :content="content" :role="fileMessage.role" />
                </block>
              </template>
            </c-chat-message>
          </view>
        </view>
      </view>
    </view>
    <!-- chatactionbar对话操作 -->
    <view class="pilot">
      <view>
        <view>基础类型</view>
        <c-toast ref="t-toast" />
        <view class="container">
          <c-chat-actionbar :content="content" @actions="handleAction_actionbar" />
        </view>
      </view>
      <view>
        <view>手动初始化状态</view>
        <c-toast ref="t-toast" />
        <view class="container">
          <c-chat-actionbar :content="content" :comment="comment" @actions="handleAction_actionbar" />
        </view>
      </view>
    </view>
    <!-- chatmarkdown内容 -->
    <view class="pilot">
      <c-example-panel title="02 代码块与表格" desc="代码块">
        <view class="chat-example-block">
          <c-chat-markdown :content="markdownContent" @click="handleNodeTap" />
        </view>
      </c-example-panel>
      <c-example-panel desc="表格">
        <view class="chat-example-block">
          <c-chat-markdown :content="markdownContent_table" @click="handleNodeTap_table" />
        </view>
      </c-example-panel>
    </view>
    <!-- chatthinking思考过程 -->
    <view class="pilot">
      <c-example-panel title="01 组件类型" desc="支持多种加载动效类型，包括 gradient、moving、dots">
        <view class="chat-example-block">
          <c-chat-thinking :content="content_think" :collapsed="collapsed" layout="block" :status="status"
            animation="moving" @collapsedChange="handleCollapsedChange" />
        </view>
        <c-example-panel desc="collapsed设置自动收起">
          <c-button theme="light" @click="onClickThink">collapsed控制自动收起</c-button>
        </c-example-panel>
      </c-example-panel>
      <c-example-panel title="02 组件状态" desc="思考中">
        <view class="chat-example-block">
          <c-chat-thinking :content="content_think" layout="block" :status="status_thinking"
            @collapsedChange="handleCollapsedChange" />
        </view>
      </c-example-panel>
    </view>
    <!-- chatloading对话加载 -->
    <view class="pilot">
      <view class="chat-example">
        <view class="chat-example-block">
          <c-chat-loading animation="gradient" />
        </view>
        <view class="chat-example-block">
          <c-chat-loading animation="moving" />
        </view>
        <view class="chat-example-block">
          <c-chat-loading animation="dots" />
        </view>
        <view class="chat-example-block">
          <c-chat-loading animation="dots" text="加载中..." />
        </view>
      </view>
    </view>
    <!-- attachments文件附件 -->
    <view class="pilot">
      <view class="chat-example attachments-example">
        <view v-for="item in items" :key="`${item.url}:${item.status}`" class="chat-example-block">
          <c-attachments :items="[item]" @file-click="onFileClick_file" @remove="removeAttachment(item)">
            <template #file-icon>
              <WordIcon v-if="item.fileType === 'doc'" size="48rpx" />
              <ExcelIcon v-else-if="item.fileType === 'excel'" size="48rpx" />
              <PdfIcon v-else-if="item.fileType === 'pdf'" size="48rpx" />
              <PptIcon v-else-if="item.fileType === 'ppt'" size="48rpx" />
              <Mp4Icon v-else-if="item.fileType === 'video'" size="48rpx" />
              <ImageIcon v-else-if="item.fileType === 'file'" size="48rpx" />
              <c-icon v-else name="file-zip-filled" color="#E37318" size="48rpx" />
            </template>
          </c-attachments>
        </view>
      </view>
    </view>
    <!-- chatcontents对话正文 -->
    <view class="pilot chat-content-example">
      <view class="chat-example">
        <view class="title"> 用户内容纯文本支持HTML转义 </view>
        <view class="chat-example-block">
          <c-chat-content :content="userContent" role="user" />
        </view>
      </view>

      <view class="chat-example">
        <view class="title"> 助手内容（Markdown） </view>
        <view class="chat-example-block">
          <c-chat-content :content="assistantContent" role="assistant" @click="onClick_content" />
        </view>
      </view>
    </view>
    <view class="pilot">

    </view>
  </MobileShell>
</template>

<style lang="less" scoped>
.pilot {
  padding: 24px;
  background: white;
  border: 1px solid #e5e6eb;
  border-radius: 8px;
}

// chatlist对话列表
.chat-list-wordmark-message :deep(.t-chat-message .t-chat-message__avatar-image) {
  width: 96rpx;
  height: 32rpx;
  border-radius: 0;
}

.chat-box {
  padding-top: 32rpx;
  box-sizing: border-box;
}

.t-chat__list {
  padding: 0 0 0 32rpx;
  box-sizing: border-box;
}

.t-chat-message {
  padding: 0 32rpx;
}

// chatsender对话输入
.demo-attachments-container {
  padding: 56rpx 0 0 0;
  background-color: var(--td-bg-color-container);
  height: 608rpx;
  position: relative;
  transition: all 0.3s;
}

/* 聊天发送器包装器 */
.chat-sender-demo-wrapper {
  margin-bottom: 32rpx;
  /* border: 2rpx solid #e5e5e5; */
  border-radius: 8rpx;
  overflow: hidden;
}

.chat-sender-height-limit {
  height: 72rpx;
  padding: 0 24rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chat-sender-height-left-limit {
  height: 70rpx;
  width: 70rpx;
  border-top: 1px var(--td-component-stroke) dashed;
  border-left: 1px var(--td-component-stroke) dashed;
  border-top-left-radius: 32rpx;
}

.chat-sender-height-right-limit {
  height: 70rpx;
  width: 70rpx;
  border-top: 1px var(--td-component-stroke) dashed;
  border-right: 1px var(--td-component-stroke) dashed;
  border-top-right-radius: 32rpx;
}

.chat-sender-placeholder {
  font-size: 32rpx;
  font-weight: 600;
  color: var(--demo-chat-sender-placeholder);
  text-align: center;
  height: 48rpx;
}

.show-upload-menu {
  height: 780rpx;
}

.demo-attachments-footer {
  height: 32rpx;
  width: 100%;
  text-align: center;
  font-size: 20rpx;
  line-height: 32rpx;
  color: rgba(0, 0, 0, 0.4);
  position: absolute;
  bottom: 32rpx;
}

.chat-sender-wrapper {
  position: absolute;
  width: 100%;
  bottom: 0rpx;
  background-color: var(--td-bg-color-container);
}

/* 聊天发送器包装器 */
.chat-sender-wrapper {
  /* border: 2rpx solid #e5e5e5; */
  border-radius: 8rpx;
  overflow: hidden;
  background-color: var(--td-bg-color-container);
}

.demo-footer-prefix {
  display: flex;
  align-items: center;
}

.deep-think-block {
  padding: 0 24rpx;
  height: 60rpx;
  margin-right: 16rpx;
}

.deep-think-text {
  margin-left: 8rpx;
}

.deep-think-block,
.net-search-block {
  color: var(--td-text-color-primary);
  border-radius: 200rpx;
  border: 2rpx solid var(--td-component-border);
  display: flex;
  justify-content: center;
  align-items: center;
}

.net-search-block {
  width: 64rpx;
  height: 60rpx;
}

.active {
  border-color: var(--td-brand-color-light-active);
  color: var(--td-brand-color);
  background-color: var(--td-brand-color-light);
}

// chatrecord对话记录
.chat-record-example :deep(.t-chat-message.assistant .t-chat-message__avatar-image) {
  width: 96rpx;
  height: 32rpx;
  border-radius: 0;
}

.chat-box {
  padding-top: 32rpx;
  box-sizing: border-box;
}

.t-chat-message {
  padding: 0 32rpx;
}

.speech-slot-btn,
.speech-btn-error {
  /* 不设置 height，让 chat-sender 父容器的 min-height(134rpx) 自然撑起，
     避免与 t-chat-record-hook 的 padding/line-height 叠加导致总高度超过 keyboard 模式 */
  width: 100%;
  text-align: center;
  gap: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  line-height: 48rpx;
  color: rgba(0, 0, 0, 0.9);
}

.speech-btn-error {
  color: red;
}

.demo-footer-prefix {
  display: flex;
  align-items: center;
}

// chatmessage对话消息
.chat-example {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.chat-example-block {
  background-color: var(--td-bg-color-container);
  padding: 32rpx 32rpx 0 32rpx;
}

// chatactionbar对话操作
.container {
  padding: 32rpx;
  background-color: var(--td-bg-color-container);
}

.layout-btn {
  margin: 16rpx 0;
  padding: 12rpx 24rpx;
  background-color: #0052d9;
  color: #fff;
  border: none;
  border-radius: 8rpx;
  font-size: 28rpx;
}

.demo-text {
  padding: 16rpx 0;
}

.checkbox-group {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

// chatmarkdown内容
.chat-example-block {
  background-color: var(--td-bg-color-container);
  padding: 32rpx;
}

// chatloading对话加载
.chat-example {
  background-color: var(--td-bg-color-container);
  padding: 32rpx;
  display: flex;
  align-items: center;
  gap: 48rpx;
}

.attachments-example {
  .chat-example-block {
    box-sizing: border-box;
    max-width: 100%;
  }

  :deep(.t-attachments__files) {
    flex: none;
    max-width: 100%;
    padding-right: 4px;
  }

  // 删除按钮向上、向右各伸出 4px，滚动区域需给它留出空间。
  :deep(.t-attachments__file--removable) {
    margin-top: 4px;
  }

  :deep(.t-attachments__file.file) {
    width: 352rpx;
    max-width: 100%;
  }
}

.chat-content-example {
  .chat-example {
    align-items: stretch;
  }

  .chat-example-block {
    padding-inline: 0;
  }

  :deep(.t-chat-content) {
    max-width: 100%;
  }

  :deep(.t-chat-markdown-code__content) {
    box-sizing: border-box;
  }
}
</style>
