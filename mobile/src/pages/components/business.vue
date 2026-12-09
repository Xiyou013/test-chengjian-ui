<script setup lang="ts">
import MobileShell from '../../components/MobileShell.vue'
import { reactive, ref, onUnmounted, computed } from 'vue';
import {
  CButton, CIcon, CTag, CText, CInput, CPopup, CTextarea, CPersonPicker, CStatisticsTree
  , CAttachmentList
} from '@chengjian/foundation-uniapp';
import {
  CPersonPickerId, CPersonPickerPerson, CPersonPickerOrganization, CStatisticsTreeNode
  , CAttachmentListItem
} from '@chengjian/foundation-uniapp';

// 工作台卡片
// 团队卡片仅作展示；数值和说明由宿主提供，不推导身份或权限。
const metrics = [
  { id: 'total', label: '在职总数', value: '186', description: '集团本部', icon: 'users', color: '#1677ff' },
  { id: 'formal', label: '正式员工', value: '145', description: '占比 78%', icon: 'circle-check', color: '#10b981' },
  { id: 'senior', label: '高/正高职称', value: '52', description: '占团队 28%', icon: 'file-text', color: '#f59e0b' },
  { id: 'builder', label: '持建造师', value: '63', description: '持证率 34%', icon: 'badge', color: '#5b6bff' },
];

// 页头与区块标题
// 路径由宿主提供，并在宿主 pages.json 中注册。
const record = {
  name: '林明远',
  status: '已提交',
  organization: '城建集团本部 / 领导班子',
  position: '集团副总裁',
  date: '2026-11-23',
  weekday: '周一',
  submittedAt: '2026-11-23 18:12',
  detailUrl: '/pages/components/index',
};
function openRecord() {
  // 跳转普通页面
  // uni.navigateTo({ url: record.detailUrl });
  // 跳转底部Tab页面
  uni.switchTab({ url: record.detailUrl })
}

// 记录明细
const profile = reactive({
  name: '林明远',
  gender: '男',
  age: 48,
  birthday: '1978-05-14',
  ethnicity: '汉族',
  nativePlace: '江苏南京',
  birthplace: '江苏南京',
  health: '健康',
  specialties: '大型市政EPC总承包治理、投融资统筹、履职考核体系建设',
});
const shortFields = [
  { key: 'ethnicity', label: '民族', limit: 40, placeholder: '如：汉族' },
  { key: 'nativePlace', label: '籍贯', limit: 160, placeholder: '如：江苏南京' },
  { key: 'birthplace', label: '出生地', limit: 160, placeholder: '如：江苏南京' },
  { key: 'health', label: '健康状况', limit: 80, placeholder: '如：健康' },
] as const;
function openEditor() {
  console.log('编辑')
}
const task = reactive({
  title: '冬季施工防冻养护与特种作业持证专项排查',
  orgName: '城建集团本部',
  publisherName: '林明远',
  ownerName: '林明远',
  deadline: '2026-11-25 18:00',
  assignees: ['陈知行', '许明哲', '顾景明'],
  requirement:
    '请各在建项目部对照集团《2026冬季施工十条红线》，逐项核查混凝土保温措施、塔吊防滑装置及电工/焊工/司索工持证有效期，形成签字台账并附现场照片。',
  acceptanceCriteria:
    '1. 台账覆盖 100% 在岗班组；2. 到期 30 天内证书均已提交复审回执；3. 项目经理与安全总监双签。',
});
const metadata = [
  { key: 'orgName', label: '发布机构' },
  { key: 'publisherName', label: '发布人' },
  { key: 'ownerName', label: '所有权人' },
  { key: 'deadline', label: '截止时间' },
] as const;

// 表单提交
const account = { name: '林明远', mobile: '13800138001' };
const form = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
});
const visible = reactive({
  currentPassword: false,
  newPassword: false,
  confirmPassword: false,
});
const fields = [
  {
    key: 'currentPassword',
    label: '当前密码',
    eyeLabel: '当前密码',
    placeholder: '请输入当前密码',
    limit: 128,
  },
  {
    key: 'newPassword',
    label: '新密码',
    eyeLabel: '新密码',
    placeholder: '至少 8 位，需含字母与数字',
    limit: 72,
  },
  {
    key: 'confirmPassword',
    label: '确认新密码',
    eyeLabel: '确认密码',
    placeholder: '请再次输入新密码',
    limit: 72,
  },
] as const;
const submitting = ref(false);
const error = ref('');
const submitted = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;
onUnmounted(() => clearTimeout(timer));
function utf8Bytes(value: string) {
  let bytes = 0;
  for (const character of value) {
    const point = character.codePointAt(0)!;
    if (point <= 0x7f) bytes += 1;
    else if (point <= 0x7ff) bytes += 2;
    else if (point <= 0xffff) bytes += 3;
    else bytes += 4;
  }
  return bytes;
}
function validatePassword() {
  if (!form.currentPassword) return '请输入当前密码';
  if (form.newPassword.length < 8 || !form.newPassword.trim())
    return '新密码至少 8 位';
  if (utf8Bytes(form.newPassword) > 72) return '新密码不能超过 72 字节';
  if (!/[A-Za-z]/.test(form.newPassword) || !/\d/.test(form.newPassword))
    return '新密码须同时包含字母与数字';
  if (form.newPassword === form.currentPassword)
    return '新密码不能与当前密码相同';
  if (!form.confirmPassword) return '请再次输入新密码';
  if (form.newPassword !== form.confirmPassword) return '两次新密码不一致';
  return '';
}
function clearFeedback() {
  error.value = '';
  submitted.value = false;
}
function submitChange() {
  if (submitting.value) return;
  submitted.value = false;
  error.value = validatePassword();
  if (error.value) return;
  submitting.value = true;
  // 示例仅模拟提交等待。接入宿主后，在服务确认成功时清空字段。
  timer = setTimeout(() => {
    for (const { key } of fields) {
      form[key] = '';
      visible[key] = false;
    }
    submitting.value = false;
    submitted.value = true;
  }, 180);
}

const profile_form = reactive({
  ethnicity: '汉族',
  nativePlace: '江苏南京',
  birthplace: '江苏南京',
  health: '健康',
  specialties: '大型市政EPC总承包治理、投融资统筹、履职考核体系建设',
});
const shortFields_form = [
  { key: 'ethnicity', label: '民族', placeholder: '如：汉族', limit: 40 },
  {
    key: 'nativePlace',
    label: '籍贯',
    placeholder: '如：江苏南京',
    limit: 160,
  },
  {
    key: 'birthplace',
    label: '出生地',
    placeholder: '如：江苏南京',
    limit: 160,
  },
  { key: 'health', label: '健康状况', placeholder: '如：健康', limit: 80 },
] as const;
const draft = reactive({ ...profile_form });
const editing = ref(false);
const saved = ref(false);
function openEditor_form() {
  Object.assign(draft, profile_form);
  editing.value = true;
}
function closeEditor() {
  editing.value = false;
}
function saveProfile() {
  for (const { key, limit } of shortFields_form)
    profile_form[key] = draft[key].trim().slice(0, limit);
  profile_form.specialties = draft.specialties.trim().slice(0, 40);
  saved.value = true;
  closeEditor();
}

// 人员选择
const people: CPersonPickerPerson[] = [
  {
    id: '1',
    name: '陈明（示例）',
    description: '机关 · 综合管理部 · 工程师',
    org_id: '2',
  },
  {
    id: '2',
    name: '李悦（示例）',
    description: '城市更新项目 · 工程部 · 负责人',
    org_id: '4',
  },
  {
    id: '3',
    name: '王宁（示例）',
    description: '机关 · 综合管理部 · 专员',
    org_id: '2',
  },
];
const orgs: CPersonPickerOrganization[] = [
  { id: '1', parentId: null, name: '示例公司', type: 'company' },
  { id: '2', parentId: '1', name: '综合管理部', type: 'dept' },
  {
    id: '3',
    parentId: '1',
    name: '城市更新项目部',
    type: 'project',
    projectStatus: '在建',
  },
  { id: '4', parentId: '3', name: '工程部', type: 'projDept' },
];
// Arrays cross the H5/WeChat boundary without losing Set entries.
const allowed: CPersonPickerId[] = ['2', '4'];
const selected = ref<CPersonPickerId[]>([]),
  single = ref<CPersonPickerId[]>([]);
const identity = ref(1),
  loadError = ref('');
function switchIdentity() {
  identity.value += 1;
  selected.value = [];
  single.value = [];
}
function toggleError() {
  loadError.value = loadError.value ? '' : '人员加载失败';
}
function retry() {
  loadError.value = '';
}

// 组织结构树
const nodes = ref<CStatisticsTreeNode[]>([
  {
    id: 'company',
    label: '示例公司',
    value: '76%',
    description: '已填 76 / 100 人天',
    icon: 'building-2',
    children: [
      {
        id: 'office',
        label: '公司机关',
        value: '80%',
        description: '已填 48 / 60 人天',
        icon: 'briefcase-business',
        children: [
          {
            id: 'general',
            label: '综合管理部',
            value: '80%',
            description: '已填 48 / 60 人天',
            icon: 'briefcase-business',
          },
        ],
      },
      {
        id: 'projects',
        label: '在建项目',
        value: '70%',
        description: '已填 28 / 40 人天',
        icon: 'folder',
      },
    ],
  },
]);
const title = ref('');
const titleOptions = [
  { label: '常规标题', value: '组织填报明细' },
  {
    label: '长标题',
    value: '不同管理范围内各组织的填报及人员工作完成情况统计明细',
  },
  { label: '无标题', value: '' },
];
const empty = ref(false);
const currentNodes = computed(() => (empty.value ? [] : nodes.value));
const detailId = ref<string | null>(null);
function findNode(
  items: CStatisticsTreeNode[],
  id: string,
): CStatisticsTreeNode | undefined {
  for (const node of items) {
    if (node.id === id) return node;
    const child = findNode(node.children || [], id);
    if (child) return child;
  }
}
// Resolve feedback against current data so it cannot name a removed or disabled node.
const detailResult = computed(() => {
  const node =
    detailId.value === null
      ? undefined
      : findNode(currentNodes.value, detailId.value);
  return node && node.detail !== false && !node.detailDisabled
    ? `查看 ${node.id} 明细`
    : '';
});
function toggleEmpty() {
  empty.value = !empty.value;
  detailId.value = null;
}

// 附件列表
// 替换为宿主的附件数据；id 保持字符串，并与实际文件记录一一对应。
const items = ref<CAttachmentListItem[]>([
  {
    id: 'task-att-0',
    name: '2026冬季施工十条红线检查表.xlsx',
    meta: '248 KB',
    actions: { open: true, download: true },
  },
  {
    id: 'task-att-1',
    name: '特种作业证核验模板.pdf',
    meta: '1.2 MB',
    actions: { open: true, download: true },
  },
]);
const feedback = ref<{ kind: 'open' | 'download'; id: string } | null>(
  null,
);
const feedbackText = computed(() => {
  if (!feedback.value) return '';
  const { kind, id } = feedback.value;
  const file = items.value.find((item) => item.id === id);
  if (!file || file.disabled || !(file.actions?.[kind] ?? kind === 'open'))
    return '';
  return `${kind === 'open' ? '查看' : '下载'}：${file.name}（${id}）`;
});
function showAction(kind: 'open' | 'download', id: string) {
  const file = items.value.find((item) => item.id === id);
  if (!file) return;
  // 在这里接入宿主的权限检查及文件预览/下载，本例仅回显收到的操作。
  feedback.value = { kind, id };
}
</script>

<template>
  <MobileShell current="business">
    <!-- 工作台卡片 -->
    <view class="pilot v-padding-z">
      <p class="p-view">工作台卡片:</p>
      <view class="workbench-team">
        <view class="workbench-team__grid">
          <view v-for="metric in metrics" :key="metric.id" class="workbench-team__card">
            <view class="workbench-team__head">
              <view class="workbench-team__label"><c-text :content="metric.label"
                  custom-style="margin:0;font:inherit;color:inherit;" /></view>
              <view class="workbench-team__icon"><c-icon :name="metric.icon" :color="metric.color" size="20px" /></view>
            </view>
            <view class="workbench-team__value" :class="{ 'workbench-team__value--brand': metric.id === 'total' }">
              <c-text :content="metric.value" custom-style="margin:0;font:inherit;color:inherit;" />
            </view>
            <view class="workbench-team__description"><c-text :content="metric.description"
                custom-style="margin:0;font:inherit;color:inherit;" /></view>
          </view>
        </view>
      </view>
    </view>
    <!-- 页头与区块标题 -->
    <view class="pilot v-padding-m">
      <p class="p-view">页头与区块标题:</p>
      <view class="submission-example">
        <view class="submission-example__record">
          <view class="submission-example__top">
            <c-button size="small" variant="text" theme="primary" :aria-label="'查看' + record.name + '的记录'"
              custom-style="margin:0;padding:0;min-width:0;height:28px;color:#1677ff;font-size:16px;line-height:24px;font-weight:600;"
              @click="openRecord">
              <view class="submission-example__name">
                <c-text :content="record.name" custom-style="margin:0;font:inherit;color:inherit;" />
                <c-icon name="chevron-right" size="16px" color="#1677ff" :aria-hidden="true" />
              </view>
            </c-button>
            <c-tag v-if="record.status" theme="success" variant="light" shape="round" size="small"
              custom-style="flex-shrink:0;padding:0 9px;height:24px;border-radius:999px;background:#e9f7ef;color:#13945f;font-size:12px;line-height:24px;">{{
                record.status }}</c-tag>
          </view>
          <view class="submission-example__organization">
            <c-text :content="record.organization + (record.position ? ' · ' + record.position : '')"
              custom-style="margin:0;font:inherit;color:inherit;" />
          </view>
          <view class="submission-example__time">
            <c-text
              :content="record.date + (record.weekday ? ' ' + record.weekday : '') + (record.submittedAt ? ' · 提交时间：' + record.submittedAt : '')"
              custom-style="margin:0;font:inherit;color:inherit;" />
          </view>
        </view>
      </view>
    </view>
    <!-- 记录明细 -->
    <view class="pilot v-padding-m">
      <p class="p-view">记录明细</p>
      <view class="record-profile">
        <view class="record-profile__card">
          <view class="record-profile__header">
            <view class="record-profile__title">
              <c-icon name="user" size="16px" color="var(--td-brand-color, #1677ff)" />
              <text>基本资料</text>
            </view>
            <c-button size="small" variant="text" theme="primary" shape="round" icon="edit" aria-label="编辑基本资料"
              custom-style="margin:0;flex-shrink:0;height:28px;padding:0 10px;background:var(--td-brand-color-light,#ebf4ff);font-size:12px;"
              @click="openEditor">编辑</c-button>
          </view>
          <view class="record-profile__row">
            <text class="record-profile__label">姓名</text>
            <text class="record-profile__value">{{ profile.name }}</text>
          </view>
          <view class="record-profile__row">
            <text class="record-profile__label">性别 / 年龄</text>
            <text class="record-profile__value">{{ profile.gender }} · {{ profile.age }} 岁</text>
          </view>
          <view class="record-profile__row">
            <text class="record-profile__label">出生日期</text>
            <text class="record-profile__value">{{ profile.birthday }}</text>
          </view>
          <view v-for="field in shortFields" :key="field.key" class="record-profile__row">
            <text class="record-profile__label">{{ field.label }}</text>
            <text class="record-profile__value">{{ profile[field.key] || '未填写' }}</text>
          </view>
          <view class="record-profile__row record-profile__row--stacked">
            <text class="record-profile__label">熟悉专业及特长</text>
            <text class="record-profile__value">{{ profile.specialties || '未填写' }}</text>
          </view>
        </view>
      </view>
      <view class="record-task">
        <view class="record-task__card">
          <view class="record-task__title">
            <c-text :content="task.title" custom-style="margin:0;color:inherit;font:inherit;" />
          </view>
          <view class="record-task__grid">
            <view v-for="field in metadata" :key="field.key" class="record-task__cell">
              <text class="record-task__label">{{ field.label }}</text>
              <text class="record-task__value">{{ task[field.key] }}</text>
            </view>
            <view v-if="task.assignees.length" class="record-task__cell record-task__cell--full">
              <text class="record-task__label">责任人</text>
              <text class="record-task__value">{{ task.assignees.join('、') }}</text>
            </view>
          </view>
          <view v-if="task.requirement" class="record-task__block">
            <text class="record-task__block-label">任务要求</text>
            <text class="record-task__body">{{ task.requirement }}</text>
          </view>
          <view v-if="task.acceptanceCriteria" class="record-task__block">
            <text class="record-task__block-label">验收标准</text>
            <text class="record-task__body">{{ task.acceptanceCriteria }}</text>
          </view>
        </view>
      </view>
    </view>
    <!-- 表单提交 -->
    <view class="pilot v-padding-m">
      <p class="p-view">表单提交：</p>
      <view class="password-form">
        <view class="password-form__card">
          <view class="password-form__account">
            <text class="password-form__name">{{ account.name }}</text>
            <text class="password-form__mobile">{{ account.mobile }}</text>
          </view>
          <view v-for="field in fields" :key="field.key" class="password-form__field">
            <c-input v-model:value="form[field.key]" layout="vertical" :label="field.label"
              :placeholder="field.placeholder" :maxlength="field.limit" :disabled="submitting"
              :type="visible[field.key] ? 'text' : 'password'" :borderless="true"
              custom-style="padding:0;background:transparent;" @change="clearFeedback">
              <template #suffix-icon>
                <c-button size="small" variant="text" shape="square"
                  :aria-label="(visible[field.key] ? '隐藏' : '显示') + field.eyeLabel"
                  :icon="visible[field.key] ? 'eye-off' : 'eye'" :disabled="submitting"
                  custom-style="margin:0;width:38px;height:38px;padding:0;color:#8a99ae;--td-button-small-icon-size:18px;"
                  @click="visible[field.key] = !visible[field.key]" />
              </template>
            </c-input>
          </view>
          <text v-if="error" role="alert" class="password-form__error">{{ error }}</text>
          <c-button block theme="primary" :disabled="submitting" :loading="submitting"
            custom-style="margin:4px 0 0;height:46px;border:0;border-radius:10px;background:linear-gradient(135deg,#1677ff,#3b91ff);box-shadow:0 8px 18px -6px rgba(22,119,255,.42);font-size:15px;font-weight:500;"
            @click="submitChange">{{ submitting ? '提交中…' : '确认修改' }}</c-button>
          <text v-if="submitted" aria-live="polite" class="password-form__result">示例已提交</text>
        </view>
      </view>
      <view class="profile-form">
        <c-button block variant="outline" theme="primary" @click="openEditor_form">编辑基本资料</c-button>
        <view v-if="saved" class="profile-form__result" aria-live="polite">
          <text class="profile-form__result-title">已保存的基本资料</text>
          <text v-for="field in shortFields_form" :key="field.key">{{ field.label }}：{{ profile_form[field.key] || '未填写'
            }}</text>
          <text>熟悉专业及特长：{{ profile_form.specialties || '未填写' }}</text>
        </view>
        <c-popup :visible="editing" placement="bottom" :prevent-scroll-through="false" @visible-change="closeEditor">
          <view class="profile-form__sheet">
            <view class="profile-form__handle" aria-hidden="true" />
            <view class="profile-form__header">
              <text>编辑基本资料</text>
              <c-button variant="text" size="small" shape="square" icon="close" aria-label="关闭编辑基本资料"
                custom-style="margin:0;width:38px;height:38px;padding:0;color:#8a99ae;--td-button-small-icon-size:19px;"
                @click="closeEditor" />
            </view>
            <scroll-view scroll-y class="profile-form__scroll">
              <view class="profile-form__fields">
                <view v-for="field in shortFields_form" :key="field.key" class="profile-form__field">
                  <c-input v-model:value="draft[field.key]" :label="field.label" layout="vertical"
                    :placeholder="field.placeholder" :maxlength="field.limit" :borderless="true"
                    custom-style="padding:0;background:transparent;" />
                </view>
                <c-textarea v-model:value="draft.specialties" label="熟悉专业及特长（限 40 字）" placeholder="如：施工管理、工程测量"
                  :maxlength="40" :fixed="true" custom-style="padding:0;background:transparent;" />
              </view>
            </scroll-view>
            <view class="profile-form__footer">
              <c-button block theme="primary"
                custom-style="height:44px;border-radius:10px;background:#1677ff;border-color:#1677ff;font-size:15px;"
                @click="saveProfile">保存</c-button>
            </view>
          </view>
        </c-popup>
      </view>
    </view>
    <!-- 人员选择 -->
    <view class="pilot v-padding-m">
      <p class="p-view">人员选择：</p>
      <view class="person-picker-example">
        <text class="person-picker-example__label">人员选择</text>
        <view class="person-picker-example__group">
          <c-person-picker v-model="selected" label="参与人员" :people="people" :orgs="orgs" :allowed="allowed" :max="2"
            :identity-key="identity" :load-error="loadError" @retry="retry" />
          <c-person-picker v-model="single" single label="联系人" :people="people" :orgs="orgs" :allowed="allowed"
            :identity-key="identity" />
        </view>
        <text class="person-picker-example__hint">已选人员：{{ selected.join('、') || '无' }}（示例上限 2 人）</text>
        <view class="person-picker-example__actions">
          <c-button block size="large" variant="outline" custom-style="margin:0;width:100%"
            @click="switchIdentity">切换身份</c-button>
          <c-button block size="large" variant="outline" custom-style="margin:0;width:100%"
            @click="toggleError">模拟加载失败</c-button>
        </view>
      </view>
    </view>
    <!-- 组织结构树 -->
    <view class="pilot v-padding-m">
      <p class="p-view">组织结构树</p>
      <view class="statistics-tree-example">
        <view class="statistics-tree-example__conditions">
          <c-button v-for="option in titleOptions" :key="option.label" size="small"
            :theme="title === option.value ? 'primary' : 'default'"
            :variant="title === option.value ? 'base' : 'outline'" custom-style="margin:0"
            @click="title = option.value">{{ option.label }}</c-button>
          <c-button size="small" :theme="empty ? 'primary' : 'default'" :variant="empty ? 'base' : 'outline'"
            custom-style="margin:0" @click="toggleEmpty">切换空树</c-button>
        </view>
        <text class="statistics-tree-example__label">组织统计树</text>
        <view class="statistics-tree-example__card">
          <c-statistics-tree :nodes="currentNodes" :title="title" @detail="detailId = $event" />
        </view>
        <text v-if="detailResult" class="statistics-tree-example__result">{{ detailResult }}</text>
      </view>
    </view>
    <!-- 附件列表 -->
    <view class="pilot v-padding-m">
      <p class="p-view">附件列表</p>
      <view class="task-attachment-example">
        <view v-if="items.length" class="task-attachment-example__section">
          <text class="task-attachment-example__label">任务附件（{{ items.length }}）</text>
          <c-attachment-list :items="items" @open="showAction('open', $event)"
            @download="showAction('download', $event)" />
        </view>
        <text v-if="items.length && feedbackText" class="task-attachment-example__feedback" aria-live="polite">{{
          feedbackText }}</text>
      </view>
    </view>
    <view class="pilot v-padding-m">
      <p class="p-view"></p>

    </view>
  </MobileShell>
</template>

<style lang="less" scoped>
.pilot {
  // 同一页内连续展示的示例随内容撑高。
  --cj-business-example-min-height: 0px;
  background: white;
  border: 1px solid #e5e6eb;
  border-radius: 8px;
}

.v-padding-z {
  padding: 0px;
}

.v-padding-m {
  padding: 10px;
}

.p-view {
  margin-bottom: 10px;
}

// 工作台卡片
.workbench-team {
  box-sizing: border-box;
  min-width: 0;
  padding: 16px 14px;
  background: #f2f6fc;
  color: var(--td-text-color-primary, #162032);
}

.workbench-team__grid {
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
  gap: 10px;
}

.workbench-team__card {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  flex: 0 0 calc((100% - 10px) / 2);
  min-width: 0;
  min-height: 104px;
  padding: 14px;
  border: 1px solid rgba(224, 234, 248, .9);
  border-radius: 16px;
  background: var(--td-bg-color-container, #fff);
  box-shadow: 0 6px 20px -6px rgba(22, 119, 255, .1), 0 2px 6px rgba(15, 38, 78, .04);
}

.workbench-team__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.workbench-team__label {
  min-width: 0;
  font-size: 13px;
  line-height: 18px;
  font-weight: 500;
  color: #4e5e76;
}

.workbench-team__icon {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 28px;
}

.workbench-team__value {
  margin: 6px 0 3px;
  font-size: 24px;
  line-height: 30px;
  font-weight: 700;
  color: #162032;
  font-variant-numeric: tabular-nums;
}

.workbench-team__value--brand {
  color: #1677ff;
}

.workbench-team__description {
  font-size: 12px;
  line-height: 16px;
  font-weight: 400;
  color: #8a99ae;
  overflow-wrap: anywhere;
}

// 页头与区块标题
.submission-example {
  box-sizing: border-box;
  min-width: 0;
  padding: 10px 10px;
  background: #EFF4FC;
}

.submission-example__record {
  min-width: 0;
  padding: 16px;
  border-bottom: 1px solid var(--td-component-stroke, #e5e6eb);
  background: var(--td-bg-color-container, #fff);
}

.submission-example__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.submission-example__name {
  display: flex;
  align-items: center;
  gap: 4px;
}

.submission-example__organization {
  margin-top: 8px;
  color: var(--td-text-color-secondary, #6b7280);
  font-size: 12px;
  line-height: 20px;
  overflow-wrap: anywhere;
}

.submission-example__time {
  margin-top: 4px;
  color: var(--td-text-color-placeholder, #86909c);
  font-size: 11px;
  line-height: 18px;
  overflow-wrap: anywhere;
}

// 记录明细
.record-profile {
  box-sizing: border-box;
  min-height: var(--cj-business-example-min-height, calc(100vh - var(--window-top, 0px) - var(--window-bottom, 0px)));
  padding: 8px 14px 16px;
  background: #f2f6fc;
}

.record-profile__card {
  padding: 14px 16px;
  border: 1px solid var(--td-component-stroke, #e8eff9);
  border-radius: 16px;
  background: var(--td-bg-color-container, #fff);
  color: var(--td-text-color-primary, #162032);
}

.record-profile__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}

.record-profile__title {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  font-size: 15px;
  line-height: 22px;
  font-weight: 600;
}

.record-profile__row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 0;
  border-top: 1px solid var(--td-component-stroke, #e8eff9);
  font-size: 13px;
  line-height: 19px;
}

.record-profile__label {
  flex-shrink: 0;
  color: var(--td-text-color-placeholder, #8a99ae);
}

.record-profile__value {
  min-width: 0;
  text-align: right;
  overflow-wrap: anywhere;
}

.record-profile__row--stacked {
  flex-direction: column;
  gap: 4px;
}

.record-profile__row--stacked .record-profile__value {
  text-align: left;
  color: var(--td-text-color-secondary, #4e5e76);
}

.record-task {
  box-sizing: border-box;
  min-height: var(--cj-business-example-min-height, calc(100vh - var(--window-top, 0px) - var(--window-bottom, 0px)));
  padding: 8px 14px 16px;
  background: #f2f6fc;
}

.record-task__card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border-radius: 16px;
  background: var(--td-bg-color-container, #fff);
  color: var(--td-text-color-primary, #162032);
  overflow-wrap: anywhere;
}

.record-task__title {
  font-size: 17px;
  line-height: 24px;
  font-weight: 600;
}

.record-task__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  padding: 12px 0;
  border-top: 1px solid var(--td-component-stroke, #e8eff9);
  border-bottom: 1px solid var(--td-component-stroke, #e8eff9);
}

.record-task__cell,
.record-task__block {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 2px;
}

.record-task__cell--full {
  grid-column: 1 / -1;
}

.record-task__label {
  color: var(--td-text-color-placeholder, #8a99ae);
  font-size: 12px;
  line-height: 18px;
}

.record-task__value {
  font-size: 13px;
  line-height: 20px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.record-task__block {
  gap: 7px;
}

.record-task__block-label {
  color: var(--td-text-color-secondary, #4e5e76);
  font-size: 13px;
  line-height: 20px;
  font-weight: 500;
}

.record-task__body {
  font-size: 14px;
  line-height: 22px;
  white-space: pre-wrap;
}

// 表单提交
.password-form {
  box-sizing: border-box;
  min-height: var(--cj-business-example-min-height, calc(100vh - var(--window-top, 0px) - var(--window-bottom, 0px)));
  padding: 8px 14px 16px;
  background: #f2f6fc;
}

.password-form__card {
  display: flex;
  flex-direction: column;
  gap: 13px;
  box-sizing: border-box;
  max-width: 400px;
  margin: 0 auto;
  padding: 18px;
  border: 1px solid #e0eaf8;
  border-radius: 20px;
  background: #fff;
  color: #162032;
  box-shadow: 0 8px 22px -8px rgba(22, 119, 255, .16);
}

.password-form__account {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding: 10px 12px;
  border: 1px solid #e8eff9;
  border-radius: 12px;
  background: #f6f9fe;
}

.password-form__name {
  font-size: 13px;
  font-weight: 600;
}

.password-form__mobile {
  color: #8a99ae;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.password-form__field {
  min-width: 0;
  --td-font-body-large: 14px/20px sans-serif;
  --td-input-placeholder-text-color: #8491a3;
  --td-input-default-text-color: #162032;
}

.password-form__field :deep(.t-input__label) {
  max-width: none;
  padding-bottom: 6px;
  font-size: 13px;
  line-height: 20px;
  color: #4e5e76;
}

.password-form__field :deep(.t-input__content) {
  box-sizing: border-box;
  min-width: 0;
  height: 44px;
  padding: 0 4px 0 13px;
  border: 1px solid #d6e4f7;
  border-radius: 10px;
  background: #f6f9fe;
}

.password-form__field :deep(.t-input__content:focus-within) {
  background: #fff;
  border-color: #1677ff;
}

.password-form__error,
.password-form__result {
  font-size: 13px;
  line-height: 19px;
}

.password-form__error {
  color: var(--td-error-color, #d54941);
}

.password-form__result {
  color: var(--td-success-color, #008858);
}

.profile-form {
  box-sizing: border-box;
  min-height: var(--cj-business-example-min-height, calc(100vh - var(--window-top, 0px) - var(--window-bottom, 0px)));
  padding: 8px 14px 16px;
  background: #f2f6fc;
}

.profile-form__result {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-top: 12px;
  padding: 14px;
  border-radius: 12px;
  background: #fff;
  color: #4e5e76;
  font-size: 13px;
  line-height: 20px;
  overflow-wrap: anywhere;
}

.profile-form__result-title {
  color: #162032;
  font-weight: 600;
}

.profile-form__sheet {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  height: 86vh;
  max-height: 620px;
  border-radius: 16px 16px 0 0;
  background: #fff;
  color: #162032;
}

.profile-form__handle {
  flex: none;
  width: 36px;
  height: 4px;
  margin: 5px auto 0;
  border-radius: 4px;
  background: #d6e4f4;
}

.profile-form__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex: none;
  gap: 8px;
  min-height: 48px;
  padding: 0 8px 0 12px;
  border-bottom: 1px solid #e8eff9;
  font-size: 16px;
  font-weight: 600;
}

.profile-form__scroll {
  flex: 1;
  height: 0;
  min-height: 0;
}

.profile-form__fields {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 14px 12px;
  --td-font-body-large: 14px/20px sans-serif;
  --td-input-default-text-color: #162032;
}

.profile-form__fields :deep(.t-input__label),
.profile-form__fields :deep(.t-textarea__label) {
  max-width: none;
  padding-bottom: 6px;
  font-size: 13px;
  line-height: 20px;
  color: #4e5e76;
}

.profile-form__fields :deep(.t-input__content),
.profile-form__fields :deep(.t-textarea__wrapper) {
  box-sizing: border-box;
  border: 1px solid #d6e4f7;
  border-radius: 10px;
  background: #f6f9fe;
}

.profile-form__fields :deep(.t-input__content) {
  height: 44px;
  padding: 0 12px;
}

.profile-form__fields :deep(.t-textarea__wrapper) {
  padding: 10px 12px;
}

.profile-form__fields :deep(.t-textarea__wrapper-inner) {
  height: 80px;
}

.profile-form__fields :deep(.t-input__content:focus-within),
.profile-form__fields :deep(.t-textarea__wrapper:focus-within) {
  background: #fff;
  border-color: #1677ff;
}

.profile-form__footer {
  flex: none;
  padding: 0 12px 16px;
}

// 人员选择
.person-picker-example {
  box-sizing: border-box;
  min-height: var(--cj-business-example-min-height, calc(100vh - var(--window-top, 0px) - var(--window-bottom, 0px)));
  min-width: 0;
  padding: 16px;
  background: #f2f6fc;
}

.person-picker-example__label {
  display: block;
  padding: 0 4px 6px;
  color: var(--td-text-color-placeholder, #86909c);
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
}

.person-picker-example__group {
  overflow: hidden;
  border-radius: 12px;
  background: var(--td-bg-color-container, #fff);
}

.person-picker-example__hint {
  display: block;
  margin: 12px 0;
  color: var(--td-text-color-secondary, #4e5969);
  font-size: 12px;
  line-height: 20px;
  overflow-wrap: anywhere;
}

.person-picker-example__actions {
  display: flex;
  flex-direction: column;
  gap: 24px;
  --td-button-large-height: 44px;
  --td-button-large-font: 400 14px / 20px var(--td-font-family);
  --td-button-border-radius: 8px;
}

// 组织结构树
.statistics-tree-example {
  box-sizing: border-box;
  min-height: var(--cj-business-example-min-height, calc(100vh - var(--window-top, 0px) - var(--window-bottom, 0px)));
  min-width: 0;
  padding: 16px;
  background: #f2f6fc;
}

.statistics-tree-example__conditions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
  --td-button-small-height: 36px;
}

.statistics-tree-example__label {
  display: block;
  margin-bottom: 8px;
  color: var(--td-text-color-secondary);
  font-size: 13px;
  line-height: 20px;
}

.statistics-tree-example__card {
  padding: 16px;
  border-radius: 12px;
  background: var(--td-bg-color-container, #fff);
}

.statistics-tree-example__result {
  display: block;
  margin-top: 12px;
  color: var(--td-text-color-primary);
  font-size: 14px;
  line-height: 22px;
  overflow-wrap: anywhere;
}

// 附件列表
.task-attachment-example {
  box-sizing: border-box;
  min-height: var(--cj-business-example-min-height, calc(100vh - var(--window-top, 0px) - var(--window-bottom, 0px)));
  min-width: 0;
  padding: 16px 14px;
  color: var(--td-text-color-primary, #1d2129);
  background: #f2f6fc;
}

.task-attachment-example__section {
  min-width: 0;
  padding: 16px;
  border-radius: 12px;
  background: var(--td-bg-color-container, #fff);
}

.task-attachment-example__label {
  display: block;
  margin-bottom: 8px;
  color: var(--td-text-color-secondary, #4e5969);
  font-size: 13px;
  line-height: 20px;
  font-weight: 500;
}

.task-attachment-example__feedback {
  display: block;
  margin-top: 12px;
  color: var(--td-text-color-secondary, #4e5969);
  font-size: 12px;
  line-height: 18px;
  overflow-wrap: anywhere;
}
</style>
