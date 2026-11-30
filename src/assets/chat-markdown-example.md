
# This is ChengJian

## This is ChengJian

### This is ChengJian

#### This is ChengJian

The point of reference-style links is not that they’re easier to write. The point is that with reference-style links, your document source is vastly more readable. Compare the above examples: using reference-style links, the paragraph itself is only 81 characters long; with inline-style links, it’s 176 characters; and as raw `HTML`, it’s 234 characters. In the raw `HTML`, there’s more markup than there is text.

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
```bash
$ npm i @chengjian/foundation-web @chengjian/foundation-web-chat
```

---

```javascript
import { createApp } from 'vue';
import ChengJianChat from '@chengjian/foundation-web-chat';
import App from './App.vue';

const app = createApp(App);
app.use(ChengJianChat);
```
