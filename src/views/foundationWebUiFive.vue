<template>
    <div class="cj-ui">
        <div class="pilot">
            <c-chatbot :chat-service-config="chatServiceConfig" />
        </div>
        <div class="pilot">
            <!-- 操作按钮 -->
            <div class="op-button-area">
                <c-radio-group v-model="historyMode" variant="default-filled" @change="handleModeChange">
                    <c-radio-button value="default">设置初始化消息</c-radio-button>
                    <c-radio-button value="history">加载历史消息</c-radio-button>
                </c-radio-group>
            </div>
            <!-- 聊天界面 -->
            <div style="margin-top: 16px; height: 352px; display: flex; flex-direction: column">
                <c-chat-list :clear-history="false">
                    <c-chat-message v-for="message in messages" :key="message.id" :message="message"
                        :placement="message.role === 'user' ? 'right' : 'left'"
                        :variant="message.role === 'user' ? 'base' : 'text'" :handle-actions="{
                            suggestion: ({ content }) => handleSuggestionClick(content.prompt || ''),
                        }" />
                </c-chat-list>

                <c-chat-sender style="
                    --td-chat-input-button-default-bg: var(--td-brand-color-disabled);
                    --td-chat-input-button-default-border-color: var(--td-brand-color-disabled);
                    " v-model="inputValue" placeholder="请输入内容"
                    :loading="status === 'pending' || status === 'streaming'" @send="handleSend" @stop="handleStop" />
            </div>
        </div>
        <div class="pilot">
            <c-chat-sender ref="chatSenderRef" v-model="inputValue_sender" class="chat-sender"
                :textarea-props="{ placeholder: '请输入消息...', }"
                :attachments-props="{ items: filesList, overflow: 'scrollX', }" :loading="loading" @send="inputEnter"
                @file-select="handleUploadFile" @file-click="handleFileClick" @remove="handleRemoveFile">
                <template #suffix="{ renderPresets }">
                    <component :is="renderPresets([{ name: 'uploadImage' }, { name: 'uploadAttachment' }])" />
                </template>
                <template #footer-prefix>
                    <div class="model-select">
                        <c-tooltip v-model:visible="allowToolTip" content="切换模型" trigger="hover">
                            <c-select v-model="selectValue" :options="selectOptions" value-type="object"
                                @focus="allowToolTip = false"></c-select>
                        </c-tooltip>
                        <c-button class="check-box" :class="{ 'is-active': isChecked }" variant="outline"
                            @click="checkClick">
                            <c-icon :icon="Atom" size="1em" class="t-icon t-icon-system-sum" style="flex-shrink: 1" />
                            <span>深度思考</span>
                        </c-button>
                    </div>
                </template>
                <template #inner-header>
                    <div v-if="showReference" :style="{
                        display: 'flex',
                        width: '100%',
                        marginBottom: '8px',
                        paddingBottom: '8px',
                        justifyContent: 'space-between',
                        borderBottom: '1px solid var(--td-component-stroke)',
                    }">
                        <div :style="{ flex: 1, display: 'flex', alignItems: 'center' }">
                            <c-icon :icon="LogIn" :size="'20px'"
                                :style="{ color: 'var(--td-text-color-disabled)', transform: 'scaleX(-1)', padding: '6px' }"
                                class="t-icon t-icon-enter" style="flex-shrink: 1" />
                            <p
                                :style="{ fontSize: '14px', color: 'var(--td-text-color-placeholder)', marginLeft: '4px' }">
                                “牛顿第一定律（惯性定律）仅适用于惯性参考系，而不适用于非惯性参考系。”
                            </p>
                        </div>
                        <c-icon :icon="X" :size="'20px'"
                            :style="{ color: 'var(--td-text-color-disabled)', padding: '6px' }" @click="onRemoveRef"
                            class="t-icon t-icon-close" style="flex-shrink: 1" />
                    </div>
                </template>
            </c-chat-sender>
        </div>
        <div class="pilot">
            <c-space direction="vertical" style="width: 100%">
                <c-divider>可配置角色，头像，昵称，时间</c-divider>
                <c-chat-message :avatar="wordmark" datetime="今天16:38" name="张三" role="user"
                    :content="messages_chat.user.content" />
                <c-chat-message :avatar="wordmark" datetime="今天16:43" name="ChengJianAI" role="assistant"
                    :content="messages_chat.ai.content" />
            </c-space>
        </div>
        <div class="pilot">
            <c-chat-actionbar :comment="comment" content="它叫 McMurdo Station ATM，是美国富国银行安装在南极洲最大科学中心麦克默多站的一台自动提款机。"
                :action-bar="['replay', 'copy', 'good', 'bad', 'share']" @actions="handleActions" />
        </div>
        <div class="pilot">
            <c-space direction="vertical">
                <c-chat-markdown :key="isDarkTheme ? 'dark' : 'light'" :content="displayText" :options="options" />
                <c-space class="c-space-style" align="center">
                    <span>代码块主题切换：</span>
                    <c-switch v-model="isDarkTheme" size="large" />
                </c-space>
            </c-space>
        </div>
        <div class="pilot">
            <c-space direction="vertical">
                <c-space>
                    <c-button @click="handleLayoutChange('block')">块状布局</c-button>
                    <c-button @click="handleLayoutChange('border')">边框布局</c-button>
                    <c-button @click="handleAnimationChange('moving')">移动动画</c-button>
                    <c-button @click="handleAnimationChange('dots')">点状动画</c-button>
                    <c-button @click="handleAnimationChange('gradient')">渐变动画</c-button>
                </c-space>
                <c-chat-thinking :content="{
                    title: title,
                }" :status="status_thinking" :layout="layout" :animation="animation" :max-height="100"
                    @collapsed-change="collapsedChangeHandle" :collapsed="collapsed">
                    <template #content>
                        <div class="content-box">
                            {{ displayText_thinking }}
                        </div>
                    </template>
                </c-chat-thinking>
            </c-space>
        </div>
        <div class="pilot">
            <c-space :style="{ display: 'flex', alignItems: 'center' }" :size="32">
                <c-chat-loading animation="moving" />
                <c-chat-loading animation="gradient" />
                <c-chat-loading animation="dots" />
            </c-space>
        </div>
        <div class="pilot">
            <c-space>
                <c-attachments :items="filesList_atta" @file-click="handleFileClick_file"></c-attachments>
            </c-space>
        </div>
        <div class="pilot">
            <c-chat-list ref="chatRef" :clear-history="chatList.length > 0 && !isStreamLoad" :data="chatList"
                :text-loading="loading_list" style="height: 600px" animation="gradient" @scroll="handleChatScroll"
                @clear="clearConfirm">
                <!-- eslint-disable vue/no-unused-vars -->
                <template #content="{ item, index }">
                    <template v-for="(content, contentIndex) in item.content" :key="contentIndex">
                        <c-chat-thinking v-if="content.type === 'thinking'" :status="content.status"
                            :content="content.data" />
                        <c-chat-content v-else :content="content.data" :role="item.role" />
                    </template>
                </template>
                <template #actionbar="{ item, index }">
                    <c-chat-actionbar v-if="item.role === 'assistant'" :content="getActionContent(item.content)"
                        :action-bar="['good', 'bad', 'replay', 'copy']" :comment="item.comment"
                        @actions="(type) => handleOperation(type, { item, index })" />
                </template>
                <template #footer>
                    <c-chat-sender v-model="query" :loading="isStreamLoad" @send="inputEnter_list" @stop="onStop">
                    </c-chat-sender>
                </template>
            </c-chat-list>
        </div>
        <div class="pilot">
            <c-chat-content :content="content" :markdown-props="markdownProps" />
        </div>
        <div class="pilot">
            <c-chat-item class="wordmark-chat" role="assistant">
                <template #avatar>
                    <img class="wordmark-avatar" :src="wordmark" alt="ChengJian 标志" />
                </template>
                <template #name>
                    <p>AI助手</p>
                </template>
                <template #datetime>
                    <p>今天16:38</p>
                </template>
                <template #content>
                    <c-chat-content
                        content="牛顿第一定律并不适用于所有参考系，它只适用于惯性参考系。在质点不受外力作用时，能够判断出质点静止或作匀速直线运动的参考系一定是惯性参考系，因此只有在惯性参考系中牛顿第一定律才适用。"></c-chat-content>
                    <div class="bubble">
                        <c-image class="wordmark-content" :src="wordmark" alt="ChengJian 标志" fit="contain" />
                        <div class="link">参考链接</div>
                        <ul>
                            <li>
                                <c-link theme="primary"> 维基百科 </c-link>
                            </li>
                            <li><c-link theme="primary"> 高中物理 </c-link></li>
                        </ul>
                    </div>
                </template>
                <template #actions>
                    <c-chat-actionbar :comment="commentValue"
                        content="牛顿第一定律并不适用于所有参考系，它只适用于惯性参考系。在质点不受外力作用时，能够判断出质点静止或作匀速直线运动的参考系一定是惯性参考系，因此只有在惯性参考系中牛顿第一定律才适用。"
                        @actions="handleOperation_item" />
                </template>
            </c-chat-item>
        </div>
        <div class="pilot">
            <c-chat-input :stop-disabled="loading_input" placeholder="请输入消息..." @send="inputEnter_input"
                @stop="handleStop_input">
                <template #suffixIcon>
                    <c-button theme="default" variant="text" size="large" class="btn chat-input-slot-send"> 发送
                    </c-button>
                </template>
            </c-chat-input>
        </div>
        <div class="pilot">
            <c-space direction="vertical">
                <c-space>
                    <c-space direction="vertical">
                        <h5>layout_reason：</h5>
                        <c-radio-group :default-value="layout_reason" @change="onLayoutChange">
                            <c-radio value="border">border</c-radio>
                            <c-radio value="block">block</c-radio>
                        </c-radio-group>
                    </c-space>
                </c-space>
                <ReasoningRoleProvider>
                <c-chat-reasoning expand-icon-placement="right" :layout="layout_reason" @expand-change="handleChange">
                    <template #header>
                        <c-chat-loading v-if="status_reason === 'streaming' || status_reason === 'pending'" text="正在思考中..." />
                        <div v-else style="display: flex; align-items: center">
                            <c-icon :icon="CircleCheck" size="1em" class="t-icon t-icon-check-circle"
                                style="flex-shrink: 1; color: var(--td-success-color-5); font-size: 20px; margin-right: 8px" />
                            <span>{{ title_reason }}</span>
                        </div>
                    </template>
                    <c-chat-content :content="displayText_reason" role="assistant" />
                </c-chat-reasoning>
                </ReasoningRoleProvider>
            </c-space>
        </div>
        <div class="pilot">

        </div>
    </div>
</template>

<script setup lang="tsx">
import { onMounted, onUnmounted, ref, watch, computed, defineComponent, shallowRef, provide } from 'vue';
import { Atom, LogIn, X, CircleCheck } from '@lucide/vue';
import katex from 'katex';
import 'katex/dist/katex.min.css';

import {
    CChatbot, CChatList, CChatMessage, CChatSender, useChat, CChatActionbar, CChatMarkdown
    , CChatThinking, CChatLoading, CAttachments, CChatContent, MockChatReasoningResponse as MockSSEResponse
    , CChatItem, CChatInput, CChatReasoning
} from '@chengjian/foundation-web-chat';
import {
    CButton, CIcon, CSelect, CTooltip, CRadioButton, CRadioGroup, CDivider, CSpace, CSwitch
    , CImage, CLink, CRadio,
} from '@chengjian/foundation-web';
import type {
    SSEChunkData, AIMessageContent, ChatServiceConfig, ChatMessagesData, TdAttachmentItem
    , UploadActionConfig, TdChatContentMDOptions
} from '@chengjian/foundation-web-chat';
import wordmark from '@chengjian/foundation-web/media/autocomplete-wordmark.png';

// * 快速开始示例
//
//  * 学习目标：
//  * - 了解 Chatbot 组件的最小配置
//  * - 理解 endpoint 和 onMessage 的作用
//  * - 实现一个基于SSE流式传输的最简可用的对话界面

// 聊天服务配置
const chatServiceConfig: ChatServiceConfig = {
    // 开发和本地预览默认使用本项目的演示服务。
    endpoint: import.meta.env.VITE_CHAT_ENDPOINT || '/__cj_demo/sse/normal',
    // 开启流式传输
    stream: true,
    onRequest: ({ prompt }) => ({
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
    }),
    // 解析后端返回的数据，转换为组件所需格式
    onMessage: ({ data }: SSEChunkData): AIMessageContent | null => {
        if (data && typeof data === 'object' && 'msg' in data && typeof data.msg === 'string') {
            return { type: 'markdown', data: data.msg };
        }
        return null;
    },
};

/**
 * 初始化消息示例
 *
 * 学习目标：
 * - 使用 defaultMessages 设置欢迎语和建议问题
 * - 通过 chatEngine.setMessages 动态加载历史消息
 * - 实现点击建议问题填充输入框
 */

const inputValue = ref<string>('');
const historyMode = ref<string>('default');
// 初始化消息
const defaultMessages: ChatMessagesData[] = [
    {
        id: 'welcome',
        role: 'assistant',
        content: [
            {
                type: 'text',
                status: 'complete',
                data: '你好！我是 ChengJian 智能助手，有什么可以帮助你的吗？',
            },
            {
                type: 'suggestion',
                status: 'complete',
                data: [
                    {
                        title: '请介绍一下 ChengJian 设计体系',
                        prompt: '请介绍一下 ChengJian 设计体系',
                    },
                    {
                        title: 'ChengJian Vue 如何快速开始使用？',
                        prompt: 'ChengJian Vue 如何快速开始使用？',
                    },
                    {
                        title: 'ChengJian 提供了哪些常用组件？',
                        prompt: 'ChengJian 提供了哪些常用组件？',
                    },
                ],
            },
        ],
    },
];
// 使用 useChat Hook
const { chatEngine, messages, status } = useChat({
    defaultMessages,
    chatServiceConfig: {
        // 开发和本地预览默认使用本项目的演示服务。
        endpoint: import.meta.env.VITE_CHAT_ENDPOINT || '/__cj_demo/sse/normal',
        stream: true,
        // 将聊天内容放入 HTTP 请求体
        onRequest: ({ prompt }) => ({
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt }),
        }),
        onMessage: (chunk: SSEChunkData): AIMessageContent | null => {
            const payload = chunk.data;
            if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return null;
            const msg = 'msg' in payload && typeof payload.msg === 'string' ? payload.msg : '';
            return {
                type: 'markdown',
                data: msg,
            };
        },
    },
});
// 模拟历史消息数据（通常从后端接口获取）
const historyMessages: ChatMessagesData[] = [
    {
        id: 'history-1',
        role: 'user',
        datetime: '2024-01-01 10:00:00',
        content: [
            {
                type: 'text',
                data: 'ChengJian 支持哪些框架？',
            },
        ],
    },
    {
        id: 'history-2',
        role: 'assistant',
        datetime: '2024-01-01 10:00:05',
        status: 'complete',
        content: [
            {
                type: 'markdown',
                data: 'ChengJian 提供以下组件库：\n\n- **Vue 3.5 Web 组件**\n- **UniApp（Vue 3.4，支持 H5 和微信小程序）**\n- **Web 与 UniApp AI Chat 组件**',
            },
        ],
    },
    {
        id: 'history-3',
        role: 'user',
        datetime: '2024-01-01 10:01:00',
        content: [
            {
                type: 'text',
                data: '如何安装 ChengJian Web 组件库？',
            },
        ],
    },
    {
        id: 'history-4',
        role: 'assistant',
        datetime: '2024-01-01 10:01:03',
        status: 'complete',
        content: [
            {
                type: 'markdown',
                data: '安装 ChengJian Web 和 AI Chat：\n\n```bash\nnpm install @chengjian/foundation-web @chengjian/foundation-web-chat\n```\n\n[查看完整快速开始](/vue-next-chat/getting-started)',
            },
        ],
    },
];
// 切换消息模式
const handleModeChange = (value: string | number | boolean) => {
    if (value === 'history') {
        chatEngine.value?.setMessages(historyMessages, 'replace');
    } else {
        chatEngine.value?.setMessages(defaultMessages, 'replace');
    }
};
// 发送消息
const handleSend = async (params: string) => {
    await chatEngine.value?.sendUserMessage({ prompt: params });
    inputValue.value = '';
};
// 点击建议问题
const handleSuggestionClick = (prompt: string) => {
    inputValue.value = prompt;
};
// 停止生成
const handleStop = () => {
    chatEngine.value?.abortChat();
};

const loading = ref(false);
const showReference = ref(true);
const onRemoveRef = () => {
    showReference.value = false;
};
const allowToolTip = ref(false);
const chatSenderRef = ref(null);
const inputValue_sender = ref('');
const selectOptions = [
    {
        label: '默认模型',
        value: 'default',
    },
    {
        label: 'Deepseek',
        value: 'deepseek-r1',
    },
    {
        label: '混元',
        value: 'hunyuan',
    },
];
const selectValue = ref({
    label: '默认模型',
    value: 'default',
});
const isChecked = ref(false);
const filesList = ref<TdAttachmentItem[]>([
    {
        key: '1',
        name: 'excel-file.xlsx',
        size: 111111,
    },
    {
        key: '2',
        name: 'word-file.docx',
        size: 222222,
    },
    {
        key: '3',
        name: 'image-file.png',
        size: 333333,
    },
    {
        key: '4',
        name: 'pdf-file.pdf',
        size: 444444,
    },
]);
const checkClick = () => {
    isChecked.value = !isChecked.value;
};
// 模拟消息发送
const inputEnter = function () {
    if (loading.value) {
        return;
    }
    if (!inputValue_sender.value) return;
    inputValue_sender.value = '';
    loading.value = true;
    setTimeout(() => {
        loading.value = false;
    }, 5000);
};
const handleRemoveFile = (e: CustomEvent<TdAttachmentItem>) => {
    filesList.value = filesList.value.filter((item) => item.key !== e.detail.key);
};
const handleUploadFile: UploadActionConfig['action'] = ({ files, name, e }) => {
    if (!files[0]) return;
    console.log('🚀 ~ handleUploadFile ~ eYLog :', e, files, name);
    // 添加新文件并模拟上传进度
    const newFile = {
        size: files[0].size,
        name: files[0].name,
        status: 'progress' as TdAttachmentItem['status'],
        description: '上传中',
    };

    filesList.value = [newFile, ...filesList.value];
    console.log('🚀 ~ handleUploadFile ~ filesListYLog :', filesList);
    setTimeout(() => {
        filesList.value = filesList.value.map((file) =>
            file.name === newFile.name
                ? {
                    ...file,
                    url: wordmark,
                    status: 'success',
                    description: `${Math.floor(newFile.size / 1024)}KB`,
                }
                : file,
        );
    }, 1000);
};
const handleFileClick = (e: CustomEvent<TdAttachmentItem>) => {
    console.log('fileClick', e.detail);
};

const messages_chat = {
    ai: {
        id: '11111',
        role: 'assistant',
        content: [
            {
                type: 'text',
                data: '牛顿第一定律并不适用于所有参考系，它只适用于惯性参考系。在质点不受外力作用时，能够判断出质点静止或作匀速直线运动的参考系一定是惯性参考系，因此只有在惯性参考系中牛顿第一定律才适用。',
            },
        ],
    },
    user: {
        id: '22222',
        role: 'user',
        content: [
            {
                type: 'text',
                data: '牛顿第一定律是否适用于所有参考系？',
            },
        ],
    },
    system: {
        id: '33333',
        role: 'system',
        content: [
            {
                type: 'text',
                data: '模型由 hunyuan 变为 GPT4',
            },
        ],
    },
    error: {
        id: '4444',
        role: 'assistant',
        status: 'error',
        content: [
            {
                type: 'text',
                data: '数据解析失败',
            },
        ],
    },
} satisfies Record<'ai' | 'user' | 'system' | 'error', ChatMessagesData>;

const comment = ref<'' | 'good' | 'bad'>('');
const handleActions = (type: string, options: { e: MouseEvent }) => {
    console.log(type, options);
    // 只有点赞或点踩才更新评价状态
    if (type === 'good' || type === 'bad') {
        comment.value = type;
    }
};

const doc = `
# This is ChengJian

## This is ChengJian

### This is ChengJian

#### This is ChengJian

The point of reference-style links is not that they’re easier to write. The point is that with reference-style links, your document source is vastly more readable. Compare the above examples: using reference-style links, the paragraph itself is only 81 characters long; with inline-style links, it’s 176 characters; and as raw \`HTML\`, it’s 234 characters. In the raw \`HTML\`, there’s more markup than there is text.

> This is a blockquote with two paragraphs. Lorem ipsum dolor sit amet.

an example | *an example* | **an example**

1. Bird
1. McHale
1. Parish
    1. Bird
    1. McHale
        1. Parish

- Red
- Green
- Blue
    - Red
    - Green
        - Blue

This is [an example](http://example.com/ "Title") inline link.

<http://example.com/>
# ChengJian（城建设计体系）核心特性与技术架构

以下是关于 ChengJian（城建设计体系）的核心特性与技术架构的表格化总结：

| 分类 | 核心内容 | 关键技术/特性 |
|------|----------|---------------|
| **设计理念** | • 设计价值观：用户为本、科技向善、突破创新... | • 设计原子单元 |
| **核心组件库** | • 基础组件：Button/Input/Table/Modal... | • 组件覆盖率  |
| **技术特性** | • 多框架支持：Vue/React/Angular... | • 按需加载 |
\`\`\`bash
$ npm i @chengjian/foundation-web @chengjian/foundation-web-chat
\`\`\`

---

\`\`\`javascript
import { createApp } from 'vue';
import ChengJianChat from '@chengjian/foundation-web-chat';
import App from './app.vue';

const app = createApp(App);
app.use(ChengJianChat);
\`\`\`
`;
const displayText = ref(doc);
const isTyping = ref(false);
const timerRef = ref<number | null>(null);
const currentIndex = ref(doc.length);
const startTimeRef = ref(Date.now());
const typeWriter = () => {
    if (!isTyping.value) return;

    if (currentIndex.value < doc.length) {
        const char = doc[currentIndex.value];
        currentIndex.value += 1;
        displayText.value += char;
        timerRef.value = setTimeout(typeWriter, 30);
    } else {
        isTyping.value = false;
    }
};
// 使用watch监听isTyping的变化
watch(isTyping, (newValue) => {
    // 清理之前的定时器
    if (timerRef.value) {
        clearTimeout(timerRef.value);
        timerRef.value = null;
    }
    if (newValue) {
        // 如果已经完成输入，点击开始则重置
        if (currentIndex.value >= doc.length) {
            currentIndex.value = 0;
            displayText.value = '';
        }
        startTimeRef.value = Date.now();
        // 延迟500ms开始打字效果
        timerRef.value = setTimeout(typeWriter, 500);
    }
});
// 定义事件处理函数，确保在onMounted和onUnmounted中使用同一个引用
const handleResourceClick = (event: any) => {
    console.log(event.target);
};
onMounted(() => {
    document.addEventListener('click', handleResourceClick);
});
onUnmounted(() => {
    document.removeEventListener('click', handleResourceClick);
});

const katexWindow = window as Window & { katex?: typeof katex };
katexWindow.katex ??= katex;
const isDarkTheme = ref(false);
const options = computed<TdChatContentMDOptions>(() => ({
    themeSettings: {
        // 代码块主题设置, 默认是'light'
        codeBlockTheme: isDarkTheme.value ? 'dark' : 'light',
    },
}));

const fullText =
    '嗯，用户问牛顿第一定律是不是适用于所有参考系。首先，我得先回忆一下牛顿第一定律的内容。牛顿第一定律，也就是惯性定律，说物体在没有外力作用时会保持静止或匀速直线运动。也就是说，保持原来的运动状态。那问题来了，这个定律是否适用于所有参考系呢？记得以前学过的参考系分惯性系和非惯性系。惯性系里，牛顿定律成立；非惯性系里，可能需要引入惯性力之类的修正。所以牛顿第一定律应该只在惯性参考系中成立，而在非惯性系中不适用，比如加速的电梯或者旋转的参考系，这时候物体会有看似无外力下的加速度，所以必须引入假想的力来解释。';
type ThinkingStatus = 'pending' | 'complete' | 'stop' | 'error';
type ThinkingLayout = 'block' | 'border';
type ThinkingAnimation = 'moving' | 'dots' | 'gradient';
const collapsed = ref(false);
// 折叠状态变化处理
const collapsedChangeHandle = (e: any) => {
    collapsed.value = e.detail;
};
const displayText_thinking = ref('');
const status_thinking = ref<ThinkingStatus>('pending');
const title = ref('正在思考中...');
const layout = ref<ThinkingLayout>('block');
const animation = ref<ThinkingAnimation>('moving');
const timerRef_thinking = ref<number | null>(null);
const currentIndex_thinking = ref(0);
const startTimeRef_thinking = ref(Date.now());
// 监听status变化
watch(status_thinking, (newStatus) => {
    if (newStatus === 'complete') {
        collapsed.value = true; // 内容结束输出后收起面板
    }
});
// 打字效果函数
const typeEffect = () => {
    if (currentIndex_thinking.value < fullText.length) {
        const char = fullText[currentIndex_thinking.value];
        currentIndex_thinking.value += 1;
        displayText_thinking.value += char;
        timerRef_thinking.value = setTimeout(typeEffect, 50);
    } else {
        // 计算耗时并更新状态
        const costTime = parseInt(((Date.now() - startTimeRef_thinking.value) / 1000).toString(), 10);
        title.value = `已完成思考（耗时${costTime}秒）`;
        status_thinking.value = 'complete';
    }
};
// 重置打字效果相关状态
const resetTypingEffect = () => {
    displayText_thinking.value = '';
    status_thinking.value = 'pending';
    title.value = '正在思考中...';
    currentIndex_thinking.value = 0;
    if (timerRef_thinking.value) clearTimeout(timerRef_thinking.value);
};
// 布局变化处理
const handleLayoutChange = (val: any) => {
    layout.value = val;
};
// 动画变化处理
const handleAnimationChange = (val: any) => {
    animation.value = val;
};
// 监听layout和animation变化
watch([layout, animation], () => {
    resetTypingEffect();
    startTimeRef_thinking.value = Date.now();
    timerRef_thinking.value = setTimeout(typeEffect, 500);
});
// 组件挂载时启动打字效果
onMounted(() => {
    startTimeRef_thinking.value = Date.now();
    timerRef_thinking.value = setTimeout(typeEffect, 500);
});
// 组件卸载时清除定时器
onUnmounted(() => {
    if (timerRef_thinking.value) clearTimeout(timerRef_thinking.value);
});

const filesList_atta: TdAttachmentItem[] = [
    {
        key: '1',
        name: 'excel-file.xlsx',
        size: 111111,
    },
    {
        key: '2',
        name: 'image-file.png',
        size: 222222,
    },
    {
        key: '3',
        name: 'word-file.docx',
        url: wordmark,
        size: 333333,
    },
    {
        key: '4',
        name: 'pdf-file.pdf',
        size: 444444,
    },
    {
        key: '5',
        name: 'ppt-file.pptx',
        size: 555555,
    },
    {
        key: '6',
        name: 'video-file.mp4',
        size: 666666,
    },
    {
        key: '7',
        name: 'audio-file.mp3',
        size: 777777,
    },
    {
        key: '8',
        name: 'zip-file.zip',
        size: 888888,
    },
    {
        key: '9',
        name: 'markdown-file.md',
        size: 999999,
        description: 'Custom description',
    },
    {
        key: '10',
        name: 'word-markdown-file.doc',
        size: 99899,
        status: 'progress',
        percent: 50,
    },
];
const handleFileClick_file = (e: any) => {
    console.log('fileClick', e.detail);
};


type DemoChatContent =
    | { type: 'text'; data: string }
    | { type: 'markdown'; data: string }
    | { type: 'thinking'; status?: 'pending' | 'complete' | 'stop' | 'error'; data: { title: string; text: string } };
type DemoChatItem = {
    avatar?: string;
    name?: string;
    datetime?: string;
    role: 'user' | 'assistant';
    status?: 'pending' | 'complete' | 'stop' | 'error';
    comment?: '' | 'good' | 'bad';
    content: DemoChatContent[];
};
type StreamControl = {
    cancelled: boolean;
    reader: ReadableStreamDefaultReader<Uint8Array> | null;
};
const fetchCancel = shallowRef<StreamControl | null>(null);
const loading_list = ref(false);
// 流式数据加载中
const isStreamLoad = ref(false);
const query = ref('');
const chatRef = ref(null);
const handleChatScroll = function ({ e }: { e: MouseEvent }) {
    console.log('handleChatScroll', e);
};
// 清空消息
const clearConfirm = function () {
    chatList.value = [];
};
const handleOperation = function (type: string, { item, index }: { item?: DemoChatItem; index: number }) {
    console.log('handleOperation', type, { item, index });
    // 对当前消息设置状态
    if (type === 'good' || type === 'bad') {
        if (item) {
            item.comment = item.comment === type ? '' : type;
        }
    }
};
// 获取操作按钮需要的内容（排除thinking类型）
const getActionContent = function (contentArray: DemoChatContent[]) {
    const textContent = contentArray.find((item) => item.type === 'text' || item.type === 'markdown');
    return textContent ? textContent.data : '';
};
// 倒序渲染
const chatList = ref<DemoChatItem[]>([
    {
        avatar: wordmark,
        name: '自己',
        datetime: '今天16:38',
        role: 'user',
        content: [
            {
                type: 'text',
                data: '南极的自动提款机叫什么名字？',
            },
        ],
    },
    {
        avatar: wordmark,
        name: 'ChengJianAI',
        datetime: '今天16:38',
        role: 'assistant',
        status: 'complete',
        content: [
            {
                type: 'text',
                data: '它叫 McMurdo Station ATM，是美国富国银行安装在南极洲最大科学中心麦克默多站的一台自动提款机。',
            },
        ],
    },
]);
const onStop = function () {
    const control = fetchCancel.value;
    if (!control) return;
    control.cancelled = true;
    const thinking = chatList.value.at(-1)?.content.find((content) => content.type === 'thinking');
    if (thinking) thinking.status = 'stop';
    if (control.reader) void control.reader.cancel().catch(console.error);
    fetchCancel.value = null;
    loading_list.value = false;
    isStreamLoad.value = false;
};
// 发送函数
const inputEnter_list = function (inputValue: string) {
    if (isStreamLoad.value) {
        return;
    }
    if (!inputValue) return;
    const params: DemoChatItem = {
        avatar: wordmark,
        name: '自己',
        datetime: new Date().toDateString(),
        role: 'user',
        content: [
            {
                type: 'text',
                data: inputValue,
            },
        ],
    };

    chatList.value.push(params);
    // 空消息占位
    const params2: DemoChatItem = {
        avatar: wordmark,
        name: 'ChengJianAI',
        datetime: new Date().toDateString(),
        role: 'assistant',
        content: [
            {
                type: 'thinking',
                status: 'pending',
                data: {
                    title: '思考中...',
                    text: '',
                },
            },
            {
                type: 'markdown',
                data: '',
            },
        ],
    };

    chatList.value.push(params2);
    void handleData();
    query.value = '';
};
const handleData = async () => {
    const lastItem = chatList.value[chatList.value.length - 1];
    if (!lastItem) return;
    const thinking = lastItem.content.find((content) => content.type === 'thinking');
    const answer = lastItem.content.find((content) => content.type === 'markdown');
    if (!thinking || !answer) {
        console.error('助手消息缺少思考内容或回答内容');
        return;
    }
    const control: StreamControl = { cancelled: false, reader: null };
    fetchCancel.value = control;
    loading_list.value = true;
    isStreamLoad.value = true;
    const mockedData = {
        reasoning: `嗯，用户问牛顿第一定律是不是适用于所有参考系。首先，我得先回忆一下牛顿第一定律的内容。牛顿第一定律，也就是惯性定律，说物体在没有外力作用时会保持静止或匀速直线运动。也就是说，保持原来的运动状态。

        那问题来了，这个定律是否适用于所有参考系呢？记得以前学过的参考系分惯性系和非惯性系。惯性系里，牛顿定律成立；非惯性系里，可能需要引入惯性力之类的修正。所以牛顿第一定律应该只在惯性参考系中成立，而在非惯性系中不适用，比如加速的电梯或者旋转的参考系，这时候物体会有看似无外力下的加速度，所以必须引入假想的力来解释。`,
        content: `牛顿第一定律（惯性定律）**并不适用于所有参考系**，它只在**惯性参考系**中成立。以下是关键点：

        ---

        ### **1. 牛顿第一定律的核心**
        - **内容**：物体在不受外力（或合力为零）时，将保持静止或匀速直线运动状态。
        - **本质**：定义了惯性系的存在——即存在一类参考系，在其中惯性定律成立。`,
    };
    try {
        const response = await new MockSSEResponse(mockedData).getResponse();
        if (control.cancelled) {
            await response.body?.cancel();
            return;
        }
        if (!response.ok) throw new Error(response.statusText || '请求失败');
        if (!response.body) throw new Error('响应内容为空');

        const reader = response.body.getReader();
        control.reader = reader;
        const decoder = new TextDecoder();
        try {
            while (!control.cancelled) {
                const { done, value } = await reader.read();
                if (control.cancelled || done) break;
                // 该本地模拟流每次 enqueue 一个完整的 JSON 对象。
                const result = JSON.parse(decoder.decode(value)) as {
                    delta: { reasoning_content: string; content: string };
                };
                loading_list.value = false;
                thinking.data.text += result.delta.reasoning_content;
                answer.data += result.delta.content;
            }
        } finally {
            control.reader = null;
            reader.releaseLock();
        }
        if (!control.cancelled) {
            thinking.status = 'complete';
            thinking.data.title = '已完成思考(耗时20秒)';
        }
    } catch (error) {
        if (!control.cancelled) {
            const message = error instanceof Error ? error.message : '请求出错';
            lastItem.status = 'error';
            thinking.status = 'error';
            thinking.data.text = message;
            answer.data = message;
        }
    } finally {
        if (fetchCancel.value === control) {
            fetchCancel.value = null;
            loading_list.value = false;
            isStreamLoad.value = false;
        }
    }
};
const markdownProps = {
    engine: 'cherry-markdown' as const,
    options: {
        themeSettings: {
            // 代码块主题设置, 默认是'light'|'dark'
            codeBlockTheme: 'dark',
        },
    },
};
const content = {
    type: 'markdown' as const,
    data: doc,
};

const commentValue = ref<'' | 'good' | 'bad'>('');
const handleOperation_item = (type: string) => {
    if (type === 'good') {
        commentValue.value = commentValue.value === 'good' ? '' : 'good';
    } else if (type === 'bad') {
        commentValue.value = commentValue.value === 'bad' ? '' : 'bad';
    }
};

const loading_input = ref(false);
const handleStop_input = function () {
    loading_input.value = false;
};
// 模拟消息发送
const inputEnter_input = function (inputValue: string) {
    if (loading_input.value) {
        return;
    }
    if (!inputValue) return;
    loading_input.value = true;
    setTimeout(() => {
        loading_input.value = false;
    }, 5000);
};

// 推理组件需要从上层注入响应式角色，局限在该示例内提供。
const ReasoningRoleProvider = defineComponent({
    setup(_props, { slots }) {
        provide('role', computed(() => 'assistant'));
        return () => slots.default?.();
    },
});

const displayText_reason = ref('');
const status_reason = ref<'pending' | 'streaming' | 'complete'>('streaming');
const title_reason = ref('正在思考中...');
const layout_reason = ref<'block' | 'border'>('block');
const animation_reason = ref('moving');
const timerRef_reason = ref<number | null>(null);
const currentIndex_reason = ref(0);
const startTimeRef_reason = ref(Date.now());
// 打字效果函数
const typeEffect_reason = () => {
    if (currentIndex_reason.value < fullText.length) {
        const char = fullText[currentIndex_reason.value];
        currentIndex_reason.value += 1;
        displayText_reason.value += char;
        timerRef_reason.value = setTimeout(typeEffect_reason, 50);
        status_reason.value = 'streaming';
    } else {
        // 计算耗时并更新状态
        const costTime = parseInt(((Date.now() - startTimeRef_reason.value) / 1000).toString(), 10);
        title_reason.value = `已完成思考（耗时${costTime}秒）`;
        status_reason.value = 'complete';
    }
};
// 重置打字效果相关状态
const resetTypingEffect_reason = () => {
    displayText_reason.value = '';
    status_reason.value = 'pending';
    title_reason.value = '正在思考中...';
    currentIndex_reason.value = 0;
    if (timerRef_reason.value) clearTimeout(timerRef_reason.value);
};
// 监听layout_reason和animation_reason变化
watch([layout_reason, animation_reason], () => {
    resetTypingEffect_reason();
    startTimeRef_reason.value = Date.now();
    timerRef_reason.value = setTimeout(typeEffect_reason, 500);
});
onMounted(() => {
    resetTypingEffect_reason();
    startTimeRef_reason.value = Date.now();
    timerRef_reason.value = setTimeout(typeEffect_reason, 500);
});
// 组件卸载时清除定时器
onUnmounted(() => {
    if (timerRef_reason.value) clearTimeout(timerRef_reason.value);
});
const onLayoutChange = (value: string | number | boolean) => {
    if (value === 'block' || value === 'border') layout_reason.value = value;
};
const handleChange = (value: boolean) => {
    console.log('handleChange', value);
};
</script>

<style lang="less" scoped>
.pilot {
    padding: 24px;
    background: white;
    border: 1px solid #e5e6eb;
    border-radius: 8px;
}

.c-space-style {
    width: 400px;
    height: auto;
}

.op-button-area {
    width: 100%;
    box-sizing: border-box;
    padding: 12px 16px;
    background: var(--td-bg-color-secondarycontainer);
}

.chat-sender {
    .btn {
        color: var(--td-text-color-disabled);
        border: none;

        &:hover {
            color: var(--td-brand-color-hover);
            border: none;
            background: none;
        }
    }

    .btn.t-button {
        height: var(--td-comp-size-m);
        padding: 0;
    }

    .model-select {
        display: flex;
        align-items: center;

        .t-select {
            width: 112px;
            height: var(--td-comp-size-m);
            margin-right: var(--td-comp-margin-s);

            .t-input {
                border-radius: 32px;
                padding: 0 15px;
            }

            .t-input.t-is-focused {
                box-shadow: none;
            }
        }

        .check-box {
            width: 112px;
            height: var(--td-comp-size-m);
            border-radius: 32px;
            box-sizing: border-box;
            flex: 0 0 auto;

            .t-button__text {
                display: flex;
                align-items: center;
                justify-content: center;

                span {
                    margin-left: var(--td-comp-margin-s);
                }
            }
        }

        .check-box.is-active {
            border: 1px solid var(--td-brand-color-focus);
            background: var(--td-brand-color-light);
            color: var(--td-text-color-brand);
        }
    }
}

:deep(t-chat-item)::part(t-chat__item__avatar-image) {
    display: block;
    width: 96px;
    height: 32px;
    object-fit: contain;
    border-radius: 0;
}

.wordmark-chat :deep(.t-chat__avatar) {
    margin: 0;
}

.wordmark-avatar {
    display: block;
    width: 72px;
    height: 24px;
    object-fit: contain;
    border-radius: 0;
}

.wordmark-chat :deep(.t-chat__content) {
    min-width: 0;
}

.wordmark-chat :deep(.t-chat__detail) {
    max-width: 100%;
}

.wordmark-content {
    display: block;
    width: 288px;
    max-width: 100%;
    aspect-ratio: 3 / 1;
    background: none;
}

.bubble {
    margin: 0 0 10px 16px;

    .link {
        margin-top: 10px;
    }

    li {
        color: var(--td-brand-color-7);
    }
}
</style>
