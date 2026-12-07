<template>
    <div class="cj-ui">
        <!-- 人员选择 -->
        <div class="pilot">
            <p>人员选择：</p>
            <div class="cj-ui people-example">
                <c-form-item label="多选人员">
                    <c-person-picker :value="selected" :people="people" :organizations="organizations"
                        :identity-key="identity" :disabled="disabled" :loading="loading" :load-error="loadError"
                        label="参与人员" :max="2" @change="selected = $event" @retry="loadError = ''" />
                </c-form-item>

                <c-person-picker single :value="single" :people="people" :organizations="organizations" label="联系人"
                    @change="single = $event" />

                <c-space break-line>
                    <c-button theme="default" @click="changeIdentity">切换身份</c-button>
                    <c-button theme="default" @click="loadError = loadError ? '' : '人员加载失败'">
                        模拟加载失败
                    </c-button>
                    <c-switch v-model="disabled" aria-label="禁用选择" />
                </c-space>

                <p>已选人员：{{ selected.join('、') || '无' }}（示例上限 2 人）</p>
            </div>
        </div>
        <!-- 页头与区块标题 -->
        <div class="pilot">
            <p>页头与区块标题：</p>
            <div class="cj-ui page-header-example">
                <c-alert v-if="notice" theme="success" :message="notice" close-btn @close="notice = ''" />
                <c-management-page-header title="项目资料" description="页面名称、说明与操作处于同一层级。">
                    <template #actions><c-button @click="visible = true">新增资料</c-button></template>
                </c-management-page-header>
                <c-dialog v-model:visible="visible" header="新建资料" dialog-class-name="cj-ui-overlay" attach="body"
                    placement="center" width="min(640px,94vw)" :close-on-overlay-click="false" :close-btn="!saving"
                    :close-on-esc-keydown="!saving" :footer="false">
                    <div ref="formRoot">
                        <c-form label-align="top" @submit="save">
                            <c-form-item v-field-label label="名称" :for="id + '-name'" required-mark
                                :status="error ? 'error' : undefined" :tips="error">
                                <c-input v-model="name" placeholder="填写名称" clearable :disabled="saving" />
                            </c-form-item>
                            <c-form-item v-field-label label="备注" :for="id + '-notes'">
                                <c-textarea v-model="notes" placeholder="可输入多行内容" :maxlength="500" :disabled="saving" />
                            </c-form-item>
                            <c-space break-line>
                                <c-button type="submit" :loading="saving">保存表单</c-button>
                                <c-button theme="default" :disabled="saving" @click="reset">重置表单</c-button>
                            </c-space>
                        </c-form>
                    </div>
                </c-dialog>
            </div>
        </div>
        <!-- 树形工作区 -->
        <div class="pilot">
            <p>树形工作区：</p>
            <c-tree-workspace class="tree-workspace-example" :data="data" :active="active" show-all
                @select="active = $event">
                <div class="tree-workspace-example__content">
                    <c-section-header title="树形工作区" description="左侧树选择范围，右侧承接内容。" />
                    <p class="tree-workspace-example__selection">当前选中编号：{{ active || '全部授权范围' }}</p>
                    <section class="tree-workspace-example__empty" role="status">
                        <c-empty>
                            <template #image><span class="tree-workspace-example__icon"><c-icon :icon="FoundationIcon"
                                        v-bind="{ name: 'inbox' }" size="24px" aria-hidden="true" /></span></template>
                            <template #title>
                                <h2 class="tree-workspace-example__title">内容区域</h2>
                            </template>
                            <template #description>
                                <p class="tree-workspace-example__description">宿主根据 select 事件加载对应数据。</p>
                            </template>
                        </c-empty>
                    </section>
                </div>
            </c-tree-workspace>
        </div>
        <!-- 卡片记录 -->
        <div class="pilot">
            <p>卡片记录：</p>
            <div class="cj-ui sky-report-example">
                <div class="sky-report-example__grid">
                    <c-stat-card class="sky-report-card" label="应报人日"
                        :value="metrics.expectedDays.toLocaleString('zh-CN')" unit="人日"
                        :description="'纳入统计 ' + metrics.memberCount + ' 人'">
                        <template #icon><span class="sky-report-icon sky-report-icon--blue"><c-icon
                                    :icon="FoundationIcon" v-bind="{ name: 'calendar-days' }"
                                    size="17px" /></span></template>
                    </c-stat-card>

                    <c-stat-card class="sky-report-card" label="实报人日"
                        :value="metrics.submittedDays.toLocaleString('zh-CN')" unit="人日"
                        :description="'请假免填扣除 ' + metrics.exemptDays + ' 人日'">
                        <template #icon><span class="sky-report-icon sky-report-icon--green"><c-icon
                                    :icon="FoundationIcon" v-bind="{ name: 'circle-check' }"
                                    size="17px" /></span></template>
                    </c-stat-card>

                    <c-card class="sky-report-card sky-report-card--coverage">
                        <div class="sky-report-card__head">
                            <span class="sky-report-card__label">总填报覆盖率</span>
                            <span class="sky-report-icon sky-report-icon--indigo"><c-icon :icon="FoundationIcon"
                                    v-bind="{ name: 'trending-up' }" size="17px" /></span>
                        </div>
                        <div class="sky-report-card__value-row">
                            <strong class="sky-report-card__value">{{ coverageRate.toFixed(1) }}%</strong>
                            <c-tag class="sky-report-card__delta" shape="round" theme="success" size="small"
                                variant="light">+{{
                                    metrics.delta }}%</c-tag>
                        </div>
                        <div class="sky-report-card__progress">
                            <c-progress :percentage="coverageRate" :label="false" :stroke-width="6"
                                :color="{ from: '#1677ff', to: '#49a6ff' }" track-color="#eaf0f9" />
                        </div>
                    </c-card>

                    <c-stat-card class="sky-report-card sky-report-card--missing" label="待补交 / 未提交"
                        :value="metrics.missingCount" unit="人" description="查看未提交名单">
                        <template #icon><span class="sky-report-icon sky-report-icon--amber"><c-icon
                                    :icon="FoundationIcon" v-bind="{ name: 'triangle-alert' }"
                                    size="17px" /></span></template>
                    </c-stat-card>
                </div>
            </div>
        </div>
        <!-- 表格示例 -->
        <div class="pilot">
            <p>表格示例</p>
            <c-record-table v-model:selected-row-keys="selected_table" :data="rows" :loading="busy" :error="error_table"
                :result="result" @refresh="refresh()" @retry="refresh()" @complete="complete">
                <template #filter-actions="{ loading }"><c-button theme="default" :disabled="loading"
                        @click="refresh(true)">模拟刷新失败</c-button></template>
            </c-record-table>
        </div>
        <!-- 结果页 -->
        <div class="pilot">
            <c-card class="cj-ui result-state-example" title="结果页状态">
                <c-tabs class="result-state-example__tabs" :value="state" @change="changeState">
                    <c-tab-panel value="403" label="暂无权限" />
                    <c-tab-panel value="404" label="内容不存在" />
                    <c-tab-panel value="success" label="操作成功" />
                </c-tabs>
                <c-result-state :kind="current.kind" :title="current.title" :description="current.description">
                    <div class="result-state-example__actions">
                        <c-button theme="default" @click="state = 'success'">返回示例列表</c-button>
                        <c-button v-if="state === '403'" @click="login">重新登录</c-button>
                    </div>
                </c-result-state>
            </c-card>
        </div>
        <div class="pilot">

        </div>
        <div class="pilot">

        </div>
        <div class="pilot">

        </div>
    </div>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, computed, useId, type ObjectDirective } from 'vue';
import {
    CButton, CFormItem, CPersonPicker, CSpace, CSwitch, CAlert, CDialog, CForm, CInput
    , CManagementPageHeader, CTextarea, CEmpty, CIcon, CSectionHeader, CTreeWorkspace
    , CCard, CProgress, CStatCard, CTag, CRecordTable, CMessagePlugin, CResultState
    , CTabPanel, CTabs
} from '@chengjian/foundation-web';
import type { CTreeWorkspaceNode, CRecordTableKey, CRecordTableRow } from '@chengjian/foundation-web';
import { Icon as FoundationIcon } from '@chengjian/foundation-web/icons';

// 人员选择
const selected = ref<number[]>([]);
const single = ref<number[]>([]);
const identity = ref(1);
const disabled = ref(false);
const loading = ref(false);
const loadError = ref('');
const organizations = [
    { id: 1, parent_id: null, name: '示例公司', kind: 'company' },
    { id: 2, parent_id: 1, name: '综合管理部', kind: 'company_department' },
    { id: 3, parent_id: 1, name: '城市更新项目部', kind: 'project', project_status: '在建' },
    { id: 4, parent_id: 3, name: '工程部', kind: 'project_department' },
];
const people = [
    { id: 1, name: '陈明（示例）', description: '机关 · 综合管理部 · 工程师', org_id: 2 },
    { id: 2, name: '李悦（示例）', description: '城市更新项目 · 工程部 · 负责人', org_id: 4 },
    { id: 3, name: '王宁（示例）', description: '机关 · 综合管理部 · 专员', org_id: 2 },
];
function changeIdentity() {
    identity.value++;
    selected.value = [];
}

// 页头与区块标题
const visible = ref(false), name = ref(''), notes = ref(''), error = ref(''), saving = ref(false), notice = ref('');
const formRoot = ref<HTMLElement>();
const id = useId();
// 将持久标签关联到 Input/Textarea 的原生控件，不依赖站点指令。
function connectLabel(el: HTMLElement) {
    const label = el.querySelector<HTMLLabelElement>('label');
    const control = el.querySelector<HTMLInputElement | HTMLTextAreaElement>('input,textarea');
    if (label && control) { control.id = label.htmlFor; control.setAttribute('aria-label', label.textContent || ''); }
}
const vFieldLabel: ObjectDirective<HTMLElement> = { mounted: connectLabel, updated: connectLabel, getSSRProps: () => ({}) };
let timer: ReturnType<typeof setTimeout>;
async function save() {
    if (saving.value) return;
    error.value = name.value.trim() ? '' : '请填写名称';
    if (error.value) { await nextTick(); formRoot.value?.querySelector('input')?.focus(); return; }
    saving.value = true;
    // 本地示例只模拟等待，业务项目在这里保存数据并处理失败反馈。
    timer = setTimeout(() => {
        saving.value = false; visible.value = false; notice.value = `“${name.value}”已保存到当前示例会话`;
    }, 300);
}
function reset() { name.value = ''; notes.value = ''; error.value = ''; }
onBeforeUnmount(() => clearTimeout(timer));

// 树形工作区
const active = ref(0);
// 数据保持稳定，选择范围不会重建树或重置展开状态。
const data: CTreeWorkspaceNode<number>[] = [{
    value: 1, label: '示例公司', children: [
        { value: 2, label: '公司机关', children: [{ value: 3, label: '综合管理部' }] },
        { value: 4, label: '在建项目', children: [{ value: 5, label: '城市更新项目部' }] },
    ],
}];

// 卡片记录
// 本地月度示例数据，不依赖业务接口、身份或路由。
const metrics = { expectedDays: 2352, submittedDays: 2140, memberCount: 168, exemptDays: 24, missingCount: 5, delta: '2.4' };
const coverageRate = metrics.submittedDays / metrics.expectedDays * 100;

// 表格示例
const rows = ref<CRecordTableRow[]>(Array.from({ length: 12 }, (_, i) => ({
    id: i + 1,
    title: ['现场巡查', '资料归档', '设备检查'][i % 3] + ' ' + (i + 1),
    owner: ['陈明', '李悦'][i % 2],
    hours: i % 8 + 1,
    status: i % 3 ? '待处理' : '已完成',
    date: '2026-10-' + String(12 - i).padStart(2, '0'),
})));
const selected_table = ref<CRecordTableKey[]>([]), busy = ref(false), error_table = ref(''), result = ref('');
let request = 0, timer_table: ReturnType<typeof setTimeout>;
function refresh(fail = false) {
    const id = ++request;
    clearTimeout(timer_table);
    busy.value = true;
    error_table.value = '';
    // 模拟请求只在此使用方示例中执行，刷新期间保留原有数据与选区。
    timer_table = setTimeout(() => {
        if (id !== request) return;
        busy.value = false;
        if (fail) error_table.value = '刷新失败，已有列表已保留';
        else result.value = '刷新完成';
    }, 400);
}
function complete(keys: CRecordTableKey[]) {
    const ids = new Set(keys);
    rows.value = rows.value.map(row => ids.has(row.id) ? { ...row, status: '已完成' } : row);
    result.value = '已完成 ' + keys.length + ' 条示例记录';
    selected_table.value = [];
}
onBeforeUnmount(() => { request++; clearTimeout(timer_table); });

// 结果页
const state = ref<'403' | '404' | 'success'>('403');
const views = {
    '403': { kind: 'permission', title: '暂无访问权限', description: '联系管理员确认授权范围' },
    '404': { kind: 'missing', title: '内容不存在', description: '记录可能已移除，请返回列表' },
    success: { kind: 'complete', title: '操作成功', description: '可以继续查看记录或返回列表' },
};
const current = computed(() => views[state.value]);
const changeState: CTabsProps['onChange'] = value => {
    if (value === '403' || value === '404' || value === 'success') state.value = value;
};
let message: ReturnType<typeof CMessagePlugin.info> | undefined;
function login() {
    if (message) CMessagePlugin.close(message);
    message = CMessagePlugin.info({ content: '请由接入项目提供重新登录入口', className: 'cj-ui-overlay' });
}
onBeforeUnmount(() => { if (message) CMessagePlugin.close(message); });
</script>

<style lang="less" scoped>
.pilot {
    padding: 24px;
    background: white;
    border: 1px solid #e5e6eb;
    border-radius: 8px;
}

// 人员选择
.people-example {
    display: grid;
    gap: 16px;
}

// 树形工作区
.tree-workspace-example__content {
    padding: 20px;
}

.tree-workspace-example__selection {
    margin: 14px 0;
    font: var(--td-font-body-medium);
}

.tree-workspace-example__empty {
    box-sizing: border-box;
    width: 100%;
    padding: 32px 16px;
    text-align: center;
    overflow-wrap: anywhere;
}

.tree-workspace-example__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: var(--td-bg-color-page);
    color: var(--td-text-color-placeholder);
}

.tree-workspace-example__title {
    margin: 0;
    font: var(--td-font-body-medium);
    font-weight: 500;
    color: var(--td-text-color-primary);
}

.tree-workspace-example__description {
    max-width: 360px;
    margin: 0 auto;
    font: var(--td-font-body-small);
    line-height: 20px;
    color: var(--td-text-color-placeholder);
}

.tree-workspace-example__empty :deep(.t-empty__title) {
    margin-top: 12px;
}

// 卡片记录
.sky-report-example {
    container-type: inline-size;
    box-sizing: border-box;
    min-width: 0;
    padding: 8px;
    background: #f2f6fc;
}

.sky-report-example__grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 16px;
    align-items: stretch;
}

.sky-report-card {
    --cj-body-size: 13px;
    --cj-body-line: 18px;
    --cj-metric-size: 28px;
    --cj-metric-line: 34px;
    --cj-secondary: #4e5e76;
    --cj-muted: #8a99ae;
    box-sizing: border-box;
    min-width: 0;
    min-height: 128px;
    border: 1px solid rgba(224, 234, 248, 0.9);
    border-radius: 16px;
    background: #fff;
    box-shadow: 0 6px 20px -6px rgba(22, 119, 255, 0.1), 0 2px 6px rgba(15, 38, 78, 0.04);
}

/* CStatCard 的 Card body 有内联间距，此处只调整本示例实例。 */
.sky-report-card :deep(.t-card__body) {
    box-sizing: border-box;
    height: 100%;
    padding: 18px 20px !important;
    display: flex;
    flex-direction: column;
}

.sky-report-card :deep(.c-stat-card__label),
.sky-report-card__head {
    display: flex;
    min-height: 34px;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
}

.sky-report-card :deep(.c-stat-card__label),
.sky-report-card__label {
    font-size: 13px;
    line-height: 18px;
    font-weight: 500;
    color: #4e5e76;
}

.sky-report-icon {
    display: inline-flex;
    flex: 0 0 34px;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    border-radius: 10px;
}

.sky-report-icon--blue {
    color: #1677ff;
}

.sky-report-icon--green {
    color: #10b981;
}

.sky-report-icon--indigo {
    color: #6366f1;
}

.sky-report-icon--amber {
    color: #f59e0b;
}

.sky-report-card :deep(.c-stat-card__value),
.sky-report-card__value-row {
    display: flex;
    align-items: baseline;
    gap: 6px;
    margin: 10px 0 8px;
}

.sky-report-card :deep(.c-stat-card__value),
.sky-report-card__value {
    font-size: 28px;
    line-height: 34px;
    font-weight: 700;
    letter-spacing: -0.4px;
    color: #162032;
    font-variant-numeric: tabular-nums;
    font-feature-settings: 'tnum' 1;
}

.sky-report-card :deep(.c-stat-card__unit) {
    margin-left: 0;
    font-size: 13px;
    line-height: 18px;
    font-weight: 400;
    letter-spacing: normal;
    color: #8a99ae;
}

.sky-report-card :deep(.c-stat-card__description) {
    margin: 0;
    font-size: 12px;
    line-height: 18px;
    color: #8a99ae;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.sky-report-card__delta {
    height: auto;
    padding: 2px 8px;
    border: 0;
    border-radius: 999px;
    background: #e9faf3;
    color: #059669;
    font-size: 11px;
    line-height: 16px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
}

.sky-report-card__progress {
    display: flex;
    align-items: center;
    height: 18px;
}

.sky-report-card__progress :deep(.t-progress) {
    width: 100%;
}

.sky-report-card--missing :deep(.c-stat-card__value) {
    color: #d97706;
}

.sky-report-card--missing :deep(.c-stat-card__description) {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    color: #1677ff;
    font-weight: 500;
}

.sky-report-card--missing :deep(.c-stat-card__description)::after {
    content: '';
    flex: 0 0 6px;
    width: 6px;
    height: 6px;
    margin: 0 4px;
    border-top: 1.5px solid currentColor;
    border-right: 1.5px solid currentColor;
    transform: rotate(45deg);
}

@container (max-width: 919px) {
    .sky-report-example__grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

@container (max-width: 559px) {
    .sky-report-example__grid {
        grid-template-columns: minmax(0, 1fr);
    }
}

// 结果页
/* 本例沿用原页签的左侧无留白及文字等宽指示条，覆盖随包主题。 */
.result-state-example .result-state-example__tabs :deep(.t-tabs__nav-item) {
    padding: 0 var(--td-comp-margin-xxl) 0 0 !important;
}

.result-state-example .result-state-example__tabs :deep(.t-tabs__bar.t-is-top)::after {
    inset: 0 var(--td-comp-margin-xxl) 0 0 !important;
}

.result-state-example__actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
}
</style>