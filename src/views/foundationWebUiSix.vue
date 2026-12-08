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
            <p>重构后的人员选择：</p>
            <div class="cj-ui invite-example">
                <c-person-picker :value="selected" :people="people" :organizations="organizations" :max="3" label="参会人员"
                    title="自定义参会人员" @change="selected = $event">
                    <!-- 删除任意一个 template，即恢复该区域的内置界面。 -->
                    <template #header="{ title, max }">
                        <div class="invite-header">
                            <strong>{{ title }}</strong>
                            <span class="invite-header__description">从已授权名单中邀请，最多选择 {{ max }} 人。</span>
                        </div>
                    </template>

                    <template
                        #filters="{ query, scopes, organizationOptions, filtersDisabled, organizationsDisabled, setQuery, setScopes }">
                        <section class="invite-filters" aria-label="查找协作人员">
                            <div class="invite-filters__field">
                                <span class="invite-filters__label">参与机构</span>
                                <div class="invite-filters__organizations" role="group" aria-label="参与机构">
                                    <c-button size="small" :theme="scopes.length ? 'default' : 'primary'"
                                        variant="outline" :disabled="organizationsDisabled"
                                        :aria-pressed="!scopes.length" @click="setScopes([])">全部机构</c-button>
                                    <c-button v-for="option in organizationOptions" :key="option.value" size="small"
                                        variant="outline" :theme="scopes.includes(option.value) ? 'primary' : 'default'"
                                        :disabled="organizationsDisabled" :aria-pressed="scopes.includes(option.value)"
                                        @click="setScopes([option.value])">{{ option.label }}</c-button>
                                </div>
                            </div>
                            <div class="invite-filters__field">
                                <span class="invite-filters__label">人员关键词</span>
                                <c-input v-control-label="'人员关键词'" :value="query" clearable :disabled="filtersDisabled"
                                    placeholder="搜索姓名、机构或岗位" @change="setQuery(String($event))" />
                            </div>
                        </section>
                    </template>

                    <template
                        #list="{ candidates, selected: draft, query, scopes, single, max, loading, loadError, selectionDisabled, filtersDisabled, toggle, selectAll, clear, clearFilters }">
                        <section class="invite-list" :aria-busy="loading" aria-label="待邀请名单">
                            <div class="invite-list__heading">
                                <span><strong>待邀请名单</strong><span class="invite-list__count">已选 {{ draft.length }} / {{
                                    max }} 人</span></span>
                                <div class="invite-list__actions">
                                    <c-button v-if="!single" size="small" variant="text"
                                        :disabled="selectionDisabled || !candidates.length" @click="selectAll">全选匹配（{{
                                            candidates.length }}）</c-button>
                                    <c-button size="small" theme="default" variant="text" :disabled="selectionDisabled"
                                        @click="clear">清空名单</c-button>
                                </div>
                            </div>
                            <div v-if="loading && !candidates.length && !loadError" class="invite-list__loading"
                                role="status" aria-label="正在加载人员">
                                <c-skeleton :row-col="[{ width: '40%' }, { width: '80%' }, { width: '60%' }]" />
                            </div>
                            <p v-if="loading && candidates.length" role="status">正在刷新人员，当前名单已保留。</p>
                            <div v-for="person in candidates" :key="person.id" class="invite-list__person">
                                <c-checkbox :checked="draft.includes(person.id)"
                                    :disabled="selectionDisabled || Boolean(person.disabled && !draft.includes(person.id))"
                                    @change="toggle(person.id, $event)">
                                    <span class="invite-list__name">{{ person.name }}</span>
                                    <span class="invite-list__description">{{ person.description }}</span>
                                </c-checkbox>
                                <c-tag v-if="person.disabled" theme="default" variant="light">已停用</c-tag>
                                <c-tag v-else-if="draft.includes(person.id)" theme="primary" variant="light">待邀请</c-tag>
                            </div>
                            <c-empty v-if="!loading && !loadError && !candidates.length" class="invite-list__empty"
                                :title="query || scopes.length ? '没有找到协作人员' : '当前暂无可邀请人员'">
                                <template v-if="query || scopes.length" #action>
                                    <c-button theme="default" variant="outline" :disabled="filtersDisabled"
                                        @click="clearFilters">重置查找条件</c-button>
                                </template>
                            </c-empty>
                        </section>
                    </template>

                    <template #footer="{ selected: draft, pending, confirmDisabled, close, confirm }">
                        <div class="invite-footer">
                            <span>确认后更新参会名单</span>
                            <div class="invite-footer__actions">
                                <c-button theme="default" variant="outline" :disabled="pending"
                                    @click="close">放弃更改</c-button>
                                <c-button theme="primary" :loading="pending" :disabled="confirmDisabled"
                                    @click="confirm">确认邀请（{{ draft.length }}）</c-button>
                            </div>
                        </div>
                    </template>
                </c-person-picker>
                <p class="invite-example__result">已确认参会人员：{{ names || '无' }}</p>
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
            <c-row :gutter="16">
                <c-col :span="3">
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
                </c-col>
            </c-row>

        </div>
        <!-- 表格示例 -->
        <div class="pilot">
            <p>表格示例</p>
            <c-record-table v-model:selected-row-keys="selected_table" :data="rows" :loading="busy" :error="error_table"
                :result="result" @refresh="refresh()" @retry="refresh()" @complete="complete">
                <template #filter-actions="{ loading }"><c-button theme="default" :disabled="loading"
                        @click="refresh(true)">模拟刷新失败</c-button></template>
            </c-record-table>
            <p>重构后的表格示例：</p>
            <div class="cj-ui record-table-minimal">
                <c-table row-key="id" :data="rows" :columns="columns" :max-height="440" table-content-width="840px"
                    hover @data-change="changeData">
                    <template #status="{ row }">
                        <c-tag :theme="row.status === '已完成' ? 'success' : 'warning'" variant="light">
                            <span class="record-table-minimal__status-dot" aria-hidden="true" />{{ row.status }}
                        </c-tag>
                    </template>
                </c-table>
            </div>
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
        <!-- 记录详情 -->
        <div class="pilot">
            <c-card :title="record.cardTitle">
                <article class="record-detail-minimal__body">
                    <c-typography-title level="h2" class="record-detail-minimal__title">{{ record.title
                    }}</c-typography-title>
                    <dl v-if="record.fields?.length" class="record-detail-minimal__fields">
                        <div v-for="field in record.fields" :key="field.id">
                            <dt>{{ field.label }}</dt>
                            <dd>{{ field.value }}</dd>
                        </div>
                    </dl>
                </article>
                <!-- 可选：内容说明。空字符串或省略 description 时不保留空标题。 -->
                <section v-if="record.description?.trim()" class="record-detail-example__section">
                    <c-typography-title level="h2" class="record-detail-example__title">内容说明</c-typography-title>
                    <p class="record-detail-example__description">{{ record.description }}</p>
                </section>
            </c-card>
        </div>
        <!-- echarts图表 -->
        <div class="pilot">
            <div class="cj-ui echarts-kind-example">
                <c-card>
                    <div v-select-label class="echarts-kind-example__field">
                        <label :for="id_char + '-state'">数据状态</label>
                        <c-select :value="state_char" :options="states"
                            :popup-props="{ overlayClassName: 'cj-ui-overlay' }" @change="changeState_char" />
                    </div>
                </c-card>
                <c-chart title="折线图" description="比较多个系列随时间的变化" kind="line" :data="data_char" :height="280"
                    :loading="state_char === 'loading'" :error="state_char === 'error' ? '数据加载失败，请重试' : ''"
                    @select="select" @error="selection = $event" />
                <c-chart title="分组柱状图" description="同一分类下的多系列比较" kind="bar" :data="data_char" :height="280"
                    :loading="state_char === 'loading'" :error="state_char === 'error' ? '数据加载失败，请重试' : ''"
                    @select="select" @error="selection = $event" />
                <p class="echarts-kind-example__note" role="status">{{ selection || '点击数据点可获取对应数据；以下均为合成示例。' }}</p>
            </div>
        </div>
        <!-- 文档富文本 -->
        <div class="pilot">
            <div class="document-rich-text-example">
                <c-document-rich-text v-model="html" :resolve-media="resolveMedia" :upload-media="uploadMedia"
                    @link="onLink" @editing-change="onEditingChange" />
                <p v-if="link && !editing" class="document-rich-text-example__link" role="status">文档来源：{{ link }}</p>
            </div>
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
    , CTabPanel, CTabs, CTable, CRow, CCol, CCheckbox, CSkeleton, CChart, CSelect, CDocumentRichText
    ,
} from '@chengjian/foundation-web';
import type {
    CTreeWorkspaceNode, CRecordTableKey, CRecordTableRow, CTableProps, CTabsProps
    , ChartData, CChartSelectEvent, CSelectProps, CDocumentMediaResolver
} from '@chengjian/foundation-web';
import { Icon as FoundationIcon } from '@chengjian/foundation-web/icons';
import documentImage from '@chengjian/foundation-web/media/rich-demo.png?no-inline';
import documentVideo from '@chengjian/foundation-web/media/rich-document.mp4?no-inline';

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
// 重构后的人员选择
const names = computed(() => people.filter(person => selected.value.includes(person.id)).map(person => person.name).join('、'));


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
// const rows = ref<CRecordTableRow[]>(Array.from({ length: 12 }, (_, i) => ({
//     id: i + 1,
//     title: ['现场巡查', '资料归档', '设备检查'][i % 3] + ' ' + (i + 1),
//     owner: ['陈明', '李悦'][i % 2],
//     hours: i % 8 + 1,
//     status: i % 3 ? '待处理' : '已完成',
//     date: '2026-10-' + String(12 - i).padStart(2, '0'),
// })));

// 重构后的table数据
// 传入完整数据；不配置 pagination，全部 12 行均可在表格内查看。
const rows = ref<RecordRow[]>(Array.from({ length: 12 }, (_, i) => ({
    id: i + 1,
    title: ['现场巡查', '资料归档', '设备检查'][i % 3] + ' ' + (i + 1),
    owner: i % 2 === 0 ? '陈明' : '李悦',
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

// 重构后的表格示例
interface RecordRow {
    id: string | number;
    title: string;
    owner: string;
    hours: number;
    status: '待处理' | '已完成';
    date: string;
}
// 直接增删列；colKey 与单元格插槽名称对应，不要求使用固定的记录字段。
const columns: CTableProps['columns'] = [
    { colKey: 'row-select', type: 'multiple', width: 48, fixed: 'left' },
    { colKey: 'title', title: '记录名称', minWidth: 220 },
    { colKey: 'owner', title: '提交人', width: 110 },
    { colKey: 'hours', title: '工时', width: 100, sorter: (a, b) => a.hours - b.hours },
    { colKey: 'date', title: '日期', width: 140 },
    { colKey: 'status', title: '状态', width: 110 },
];
// CTable 原生管理勾选和排序条件；本地排序只需回写重排后的同一批业务行。
const changeData: CTableProps['onDataChange'] = data => { rows.value = data as RecordRow[]; };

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

// 记录详情
interface RecordField { id: string; label: string; value: string }
interface RecordData {
    id: string;
    cardTitle?: string;
    title: string;
    status?: string;
    // statusTheme?: CTagProps['theme'];
    fields?: RecordField[];
    description?: string;
    // attachments?: RecordAttachment[];
}
// 仅保留本地字段数据，按需增删、重排或替换，不依赖完整模板。
const record = ref<RecordData>({
    id: 'archive-2026-q4',
    cardTitle: '资料归档记录', title: '季度项目资料整理',
    fields: [
        { id: 'owner', label: '提交人', value: '陈明（示例）' },
        { id: 'organization', label: '所属机构', value: '城市更新项目部 · 工程管理部' },
        { id: 'record-date', label: '记录日期', value: '2026-10-25' },
        { id: 'updated-at', label: '更新时间', value: '2026-10-25 14:30' },
    ],
    description: '已完成本季度资料汇总，检查文件分类、版本及归档目录，记录需要补充的资料并安排后续复核。',
});

// echarts图表
const source: ChartData = {
    categories: ['周一', '周二', '周三', '周四', '周五', '周六'],
    series: [
        { name: '本周', values: [28, 40, 36, 58, 64, 72] },
        { name: '上周', values: [20, 32, 28, 46, 48, 60] },
    ],
    unit: '条',
};
const id_char = useId(), state_char = ref<'ready' | 'loading' | 'empty' | 'error'>('ready'), selection = ref('');
const data_char = computed<ChartData>(() => state_char.value === 'empty' ? { ...source, categories: [], series: [] } : source);
const states = [
    { value: 'ready', label: '正常数据' }, { value: 'loading', label: '加载中' },
    { value: 'empty', label: '空数据' }, { value: 'error', label: '加载失败' },
];
const changeState_char: CSelectProps['onChange'] = value => {
    if (value === 'ready' || value === 'loading' || value === 'empty' || value === 'error') state_char.value = value;
};
function select(event: CChartSelectEvent) {
    const name = event.name;
    let value: unknown = event.value;
    if (Array.isArray(value)) value = value.at(-1);
    selection.value = [event.seriesName, name].filter(Boolean).join(' · ') + '：' + (typeof value === 'number' && Number.isFinite(value) ? value + (source.unit || '') : '暂无数据');
}
function connectLabel_char(el: HTMLElement) {
    const label = el.querySelector<HTMLLabelElement>('label'), input = el.querySelector<HTMLInputElement>('input');
    if (label && input) { input.id = label.htmlFor; input.setAttribute('aria-label', label.textContent || ''); }
}
const vSelectLabel: ObjectDirective<HTMLElement> = { mounted: connectLabel, updated: connectLabel, getSSRProps: () => ({}) };

// 文档富文本
const html = ref('<p>第一段正文</p><p></p><p>视频前的正文</p>' +
    '<video src="sample-video" width="50%" data-align="left" title="示例视频"></video>' +
    '<p>视频后的正文</p><h1>文档标题</h1><blockquote><p>引用原文</p></blockquote>' +
    '<table><tr><td>表格原文</td></tr></table><p><a href="https://example.test/details">文档来源</a></p>' +
    '<p><img src="' + documentImage + '" width="50%" alt="文档插图"></p>');
const link = ref(''), editing = ref(false);
let mediaDatabase: Promise<IDBDatabase> | undefined;
function openMediaDatabase() {
    if (!mediaDatabase) mediaDatabase = new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open('cj-foundation-document-rich-text-demo', 1);
        request.onupgradeneeded = () => request.result.createObjectStore('files', { autoIncrement: true });
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    }).catch(error => { mediaDatabase = undefined; throw error; });
    return mediaDatabase;
}
async function uploadMedia(kind: 'image' | 'video', file: File, signal: AbortSignal) {
    const db = await openMediaDatabase();
    if (signal.aborted) throw new Error('操作取消');
    return new Promise<string>((resolve, reject) => {
        const transaction = db.transaction('files', 'readwrite');
        const request = transaction.objectStore('files').add(file);
        const abort = () => transaction.abort();
        const cleanup = () => signal.removeEventListener('abort', abort);
        signal.addEventListener('abort', abort, { once: true });
        transaction.oncomplete = () => { cleanup(); resolve('local-' + kind + '-' + request.result); };
        transaction.onabort = () => { cleanup(); reject(signal.aborted ? new Error('操作取消') : transaction.error || new Error('媒体保存失败')); };
    });
}
const resolveMedia: CDocumentMediaResolver = async (source, kind) => {
    const local = /^local-(image|video)-(\d+)$/.exec(source);
    if (local) {
        const db = await openMediaDatabase();
        const file = await new Promise<Blob>((resolve, reject) => {
            const request = db.transaction('files').objectStore('files').get(Number(local[2]));
            request.onsuccess = () => request.result instanceof Blob ? resolve(request.result) : reject(new Error('此浏览器未保存该媒体'));
            request.onerror = () => reject(request.error);
        });
        const url = URL.createObjectURL(file);
        return { url, release: () => URL.revokeObjectURL(url) };
    }
    if (source === 'sample-video' && kind === 'video') return documentVideo;
    if (/^inserted-(image|video)$/.test(source)) throw new Error('该示例媒体未保存，请重新插入');
    return source;
};
function onLink(value: { href: string }) { if (!editing.value) link.value = value.href; }
function onEditingChange(value: boolean) {
    editing.value = value;
    if (value) link.value = '';
}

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

// 重构后的人员选择
.invite-example {
    display: grid;
    gap: 16px;
    min-width: 0;
}

.invite-example__result {
    margin: 0;
    color: var(--td-text-color-secondary);
    overflow-wrap: anywhere;
}

.invite-header {
    display: grid;
    gap: 4px;
    min-width: 0;
    padding-right: 24px;
}

.invite-header__description {
    color: var(--td-text-color-secondary);
    font-size: 12px;
    font-weight: 400;
    line-height: 20px;
}

.invite-header strong {
    font-size: 16px;
    line-height: 24px;
}

.invite-filters {
    display: grid;
    gap: 16px;
    padding: 16px;
    margin-bottom: 16px;
    background: var(--td-bg-color-secondarycontainer);
    border-radius: var(--td-radius-default);
}

.invite-filters__field {
    display: grid;
    gap: 8px;
    min-width: 0;
}

.invite-filters__label {
    color: var(--td-text-color-secondary);
}

.invite-filters__organizations,
.invite-list__actions,
.invite-footer__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.invite-filters__organizations :deep(.t-button) {
    max-width: 100%;
    height: auto;
    min-height: 28px;
    white-space: normal;
}

.invite-list {
    min-width: 0;
}

.invite-list__heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 8px;
}

.invite-list__count {
    margin-left: 12px;
    color: var(--td-text-color-secondary);
    font-size: 12px;
}

.invite-list__person {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 0;
    border-bottom: 1px solid var(--td-component-stroke);
}

.invite-list__person :deep(.t-checkbox) {
    flex: 1;
    min-width: 0;
    align-items: flex-start;
}

.invite-list__person :deep(.t-checkbox__label) {
    min-width: 0;
    white-space: normal;
    overflow-wrap: anywhere;
}

.invite-list__person :deep(.t-tag) {
    flex-shrink: 0;
}

.invite-list__name,
.invite-list__description {
    display: block;
}

.invite-list__description {
    color: var(--td-text-color-secondary);
    font-size: 12px;
    line-height: 22px;
}

.invite-list__loading,
.invite-list__empty {
    padding: 24px 8px;
}

.invite-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
    text-align: left;
}

.invite-footer>span {
    color: var(--td-text-color-secondary);
    font-size: 12px;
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

// 记录详情
.record-detail-minimal {
    min-width: 0;
    max-width: 100%;
    color: var(--td-text-color-primary, #1d2129);
}

.record-detail-minimal__body {
    display: flex;
    flex-direction: column;
    gap: 16px;
    min-width: 0;
}

.record-detail-minimal :deep(h2.record-detail-minimal__title) {
    margin: 0;
    font-size: var(--cj-section-size, 15px);
    line-height: var(--cj-section-line, 22px);
    font-weight: 600;
    overflow-wrap: anywhere;
}

.record-detail-minimal__fields {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
    margin: 0;
}

.record-detail-minimal__fields>div {
    min-width: 0;
}

.record-detail-minimal__fields dt {
    font-size: var(--cj-meta-size, 12px);
    line-height: var(--cj-meta-line, 16px);
    color: var(--cj-muted, #86909c);
    overflow-wrap: anywhere;
}

.record-detail-minimal__fields dd {
    margin: 4px 0 0;
    font-size: var(--cj-body-size, 14px);
    line-height: var(--cj-body-line, 20px);
    white-space: pre-wrap;
    overflow-wrap: anywhere;
}

@media (max-width: 767px) {
    .record-detail-minimal__fields {
        grid-template-columns: minmax(0, 1fr);
    }
}

// 文档富文本
.document-rich-text-example {
    display: grid;
    gap: 16px;
    min-width: 0;
}

.document-rich-text-example__link {
    margin: 0;
    overflow-wrap: anywhere;
    font: var(--td-font-body-medium);
}
</style>
