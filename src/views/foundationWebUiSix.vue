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
        <div class="pilot">

        </div>
        <div class="pilot">

        </div>
        <div class="pilot">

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
import { nextTick, onBeforeUnmount, ref, useId, type ObjectDirective } from 'vue';
import {
    CButton, CFormItem, CPersonPicker, CSpace, CSwitch, CAlert, CDialog, CForm, CInput
    , CManagementPageHeader, CTextarea, CEmpty, CIcon, CSectionHeader, CTreeWorkspace
    ,
} from '@chengjian/foundation-web';
import type { CTreeWorkspaceNode } from '@chengjian/foundation-web';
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
</style>