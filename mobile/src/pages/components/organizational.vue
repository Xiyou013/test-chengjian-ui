<script lang="ts">
import { reactive } from 'vue';

type Department = { id: string; parentId: string; name: string };
type Member = {
  id: string;
  departmentId: string;
  name: string;
  role?: string;
};

// 页面实例共用本次运行的通讯录。宿主可将这两组数据接入自己的 store。
const team = reactive({ id: 'team', parentId: '', name: '测试团队013' });
const departments = reactive<Department[]>([
  { id: 'office', parentId: 'team', name: '总经办' },
  { id: 'finance', parentId: 'team', name: '财务部' },
  { id: 'operations', parentId: 'team', name: '运营部' },
  { id: 'sales', parentId: 'team', name: '销售部' },
  { id: 'hr', parentId: 'team', name: '行政人事部' },
  { id: 'development', parentId: 'team', name: '开发部' },
  { id: 'testing', parentId: 'development', name: '测试部' },
]);
const members = reactive<Member[]>([
  { id: 'admin', departmentId: 'team', name: '团队管理员', role: '主管理员' },
  { id: 'tester', departmentId: 'testing', name: '林悦', role: '测试人员' },
]);
const counters = { member: 0, department: 0 };
const invitations = reactive<{ departmentId: string; name: string }[]>([]);
// 页面栈中可能还有已删除部门的旧页面。
const formerParents = new Map<string, string>();

function allocateId(kind: 'member' | 'department') {
  const existing = kind === 'member' ? members : [team, ...departments];
  let id: string;
  do {
    id = kind + '-' + ++counters[kind];
  } while (existing.some(item => item.id === id) || (kind === 'department' && formerParents.has(id)));
  return id;
}
</script>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { onLoad, onShow } from '@dcloudio/uni-app';
import {
  CButton,
  CCell,
  CEmpty,
  CIcon,
  CInput,
  CNavbar,
  CPopup,
} from '@chengjian/foundation-uniapp';

const nodes = computed(() => new Map(
  [team, ...departments].map(node => [node.id, node] as const),
));
const nodeId = ref('');
const current = computed(() => nodes.value.get(nodeId.value));
const managing = ref(false);
let managementNavStyle = '';
// #ifdef MP-WEIXIN
// 返键占 38px，右侧操作和间距占 78px，系统胶囊宽度由 CNavbar 实测。
managementNavStyle = [
  '--td-navbar-center-left:38px',
  '--td-navbar-center-width:calc(100vw - var(--td-navbar-right, 95px) - 116px)',
  '--td-navbar-title-font:600 14px/20px sans-serif',
].join(';');
// #endif
const query = ref('');
const keyword = computed(() => query.value.trim().toLowerCase());
const children = computed(() => departments.filter(node => node.parentId === nodeId.value));
const directMembers = computed(() => members.filter(member => member.departmentId === nodeId.value));
const hasContents = computed(() => !!(children.value.length || directMembers.value.length));
const childRows = computed(() => children.value.filter(node =>
  node.name.toLowerCase().includes(keyword.value),
));
const memberRows = computed(() => directMembers.value.filter(member =>
  member.name.toLowerCase().includes(keyword.value),
));
const noMatches = computed(() =>
  !!keyword.value && !childRows.value.length && !memberRows.value.length,
);
const trail = computed(() => {
  const path: Department[] = [];
  let item = current.value;
  while (item) {
    path.unshift(item);
    item = nodes.value.get(item.parentId);
  }
  return path;
});

type DirectoryPage = {
  route?: string;
  options?: { node?: string; mode?: string };
  $page?: { options?: { node?: string; mode?: string } };
};
const pageRoute = ref('');
const hasPrevious = ref(false);
const navigating = ref(false);
onLoad(options => {
  const pages = getCurrentPages() as DirectoryPage[];
  pageRoute.value = pages[pages.length - 1]?.route || '';
  hasPrevious.value = pages.length > 1;
  const requested = String(options?.node || '');
  nodeId.value = nodes.value.has(requested) || formerParents.has(requested) ? requested : '';
  managing.value = !!nodeId.value && options?.mode === 'manage';
});
onShow(() => {
  let id = nodeId.value;
  if (!formerParents.has(id) || nodes.value.has(id)) return;
  while (formerParents.has(id) && !nodes.value.has(id)) id = formerParents.get(id)!;
  goToAncestor(nodes.value.has(id) ? id : team.id, true);
});

function navigate(id: string, replace = false, manage = managing.value) {
  if (navigating.value || !pageRoute.value) return;
  navigating.value = true;
  const params = id ? '?node=' + encodeURIComponent(id) + (manage ? '&mode=manage' : '') : '';
  const options = {
    url: '/' + pageRoute.value + params,
    complete: () => { navigating.value = false; },
    fail: () => uni.showToast({ title: '暂时无法打开页面', icon: 'none' }),
  };
  if (replace) uni.redirectTo(options);
  else uni.navigateTo(options);
}

function goBack() {
  if (getCurrentPages().length > 1) uni.navigateBack({ delta: 1 });
  else if (managing.value && current.value === team) navigate(team.id, true, false);
  else if (current.value) navigate(current.value.parentId, true);
}

function goToAncestor(id: string, afterDeletion = false) {
  const pages = getCurrentPages() as DirectoryPage[];
  for (let index = pages.length - 2; index >= 0; index--) {
    const page = pages[index];
    if (page.route !== pageRoute.value) break;
    const options = page.options ?? page.$page?.options;
    if (options?.node === id && (afterDeletion || options.mode !== 'manage')) {
      uni.navigateBack({ delta: pages.length - 1 - index });
      return;
    }
  }
  // 从分享链接直接进入时，上级页面可能尚未入栈。
  navigate(id, true);
}

type Editor = 'rename' | 'member' | 'editMember' | 'department' | 'invite' | 'deleteDepartment';
const editor = ref<Editor | ''>('');
const editingMemberId = ref('');
const deletion = ref<{ id: string; parentId: string }>();
const draft = ref('');
const error = ref('');
const editTarget = computed(() => current.value || team);
const editLabel = computed(() => {
  if (editor.value === 'rename') return editTarget.value.id === team.id ? '团队名称' : '部门名称';
  return editor.value === 'department' ? '子部门名称' : '成员姓名';
});
const editTitle = computed(() => {
  switch (editor.value) {
    case 'deleteDepartment': return '确认删除部门';
    case 'rename': return nodeId.value ? '部门设置' : '编辑团队名称';
    case 'invite': return '邀请成员';
    case 'department': return '添加子部门';
    case 'editMember': return '编辑成员';
    case 'member': return '添加成员';
    default: return '编辑' + editLabel.value;
  }
});
const inviteNames = computed(() => invitations
  .filter(item => item.departmentId === nodeId.value)
  .map(item => item.name)
  .join('、'),
);

function edit(mode: Editor, member?: Member) {
  editingMemberId.value = member?.id || '';
  draft.value = mode === 'rename' ? editTarget.value.name : member?.name || '';
  error.value = '';
  editor.value = mode;
}

function closeEditor() {
  editor.value = '';
  deletion.value = undefined;
}

const receivingParent = computed(() => nodes.value.get(current.value?.parentId || ''));
const directInvites = computed(() => invitations.filter(item => item.departmentId === nodeId.value));

function requestDepartmentDeletion() {
  const department = current.value;
  if (!managing.value || !department || department.id === team.id || !receivingParent.value) return;
  deletion.value = { id: department.id, parentId: department.parentId };
  error.value = '';
  editor.value = 'deleteDepartment';
}

function deleteDepartment() {
  const target = deletion.value;
  const department = departments.find(item => item.id === target?.id);
  if (!managing.value || !target || !department || department.id === team.id ||
      department.id !== nodeId.value || department.parentId !== target.parentId ||
      !nodes.value.has(target.parentId)) {
    error.value = '部门或上级已变更，请关闭后重新确认';
    return;
  }
  for (const member of directMembers.value) member.departmentId = target.parentId;
  for (const child of children.value) child.parentId = target.parentId;
  for (const invite of directInvites.value) invite.departmentId = target.parentId;
  formerParents.set(target.id, target.parentId);
  departments.splice(departments.indexOf(department), 1);
  closeEditor();
  goToAncestor(target.parentId, true);
}

function save() {
  const value = draft.value.trim();
  if (!value) {
    error.value = '请填写' + editLabel.value;
    return;
  }
  if (editor.value === 'rename') {
    if (nodeId.value && !current.value) return;
    editTarget.value.name = value;
  }
  if (editor.value === 'editMember') {
    const member = directMembers.value.find(item => item.id === editingMemberId.value);
    if (!member) {
      error.value = '该成员已不在当前部门';
      return;
    }
    member.name = value;
  } else if (editor.value === 'department' && current.value) {
    departments.push({
      id: allocateId('department'),
      parentId: current.value.id,
      name: value,
    });
    query.value = '';
  } else if (editor.value === 'invite' && current.value) {
    invitations.push({ departmentId: current.value.id, name: value });
    uni.showToast({ title: '已记录示例邀请', icon: 'none' });
  } else if (editor.value === 'member' && current.value) {
    members.push({
      id: allocateId('member'),
      departmentId: current.value.id,
      name: value,
    });
    query.value = '';
  }
  closeEditor();
}

// 从当前组织向下遍历；重新计算候选时使用员工现在的所属部门。
const branchIds = computed(() => {
  const ids = new Set<string>();
  const pending = [nodeId.value];
  while (pending.length) {
    const id = pending.pop()!;
    if (ids.has(id)) continue;
    ids.add(id);
    for (const dept of departments) {
      if (dept.parentId === id) pending.push(dept.id);
    }
  }
  return ids;
});
const candidates = computed(() =>
  members.filter(member => branchIds.value.has(member.departmentId)),
);
const targets = computed(() => [team, ...departments]);
type BatchStep = '' | 'menu' | 'move' | 'delete' | 'destination' | 'confirmDelete';
const batch = ref<BatchStep>('');
const selectedIds = ref<string[]>([]);
const targetId = ref('');
const batchError = ref('');
const selected = computed(() =>
  candidates.value.filter(member => selectedIds.value.includes(member.id)),
);
const emptyBatch = computed(() =>
  (batch.value === 'move' || batch.value === 'delete') && !candidates.value.length,
);
const batchTitle = computed(() => {
  if (batch.value === 'destination') return '选择目标部门';
  if (batch.value === 'confirmDelete') return '确认删除成员';
  return batch.value === 'move' ? '批量移动员工' : '批量删除成员';
});

function setBatch(step: BatchStep) {
  batch.value = step;
  selectedIds.value = [];
  targetId.value = '';
  batchError.value = '';
}

function updateSelection(event: { detail: { value: string[] } }) {
  selectedIds.value = event.detail.value;
  batchError.value = '';
}

function updateTarget(event: { detail: { value: string } }) {
  targetId.value = event.detail.value;
  batchError.value = '';
}

function advanceBatch() {
  if (!selectedIds.value.length) {
    batchError.value = '请先选择成员';
    return;
  }
  if (selected.value.length !== selectedIds.value.length) {
    selectedIds.value = selected.value.map(member => member.id);
    batch.value = batch.value === 'destination' ? 'move'
      : batch.value === 'confirmDelete' ? 'delete' : batch.value;
    batchError.value = '候选成员已变更，请重新确认选择';
    return;
  }
  batchError.value = '';
  switch (batch.value) {
    case 'move':
      batch.value = 'destination';
      return;
    case 'delete':
      batch.value = 'confirmDelete';
      return;
    case 'destination':
      if (!nodes.value.has(targetId.value)) {
        batchError.value = '请选择有效的目标部门';
        return;
      }
      if (selected.value.some(member => member.departmentId === targetId.value)) {
        batchError.value = '目标部门不能是所选成员的原部门';
        return;
      }
      for (const member of selected.value) member.departmentId = targetId.value;
      break;
    case 'confirmDelete':
      for (const member of selected.value) members.splice(members.indexOf(member), 1);
      break;
    default: return;
  }
  query.value = '';
  setBatch('');
}
</script>

<template>
  <view
    class="org-page"
    :class="{ 'org-page--docked': current && (managing || hasContents) }"
  >
    <c-navbar
      :title="managing ? '管理部门和成员' : current ? team.name : '通讯录'"
      :custom-style="managing ? managementNavStyle : ''"
      :left-arrow="!!current || hasPrevious"
      :delta="0"
      :fixed="false"
      @go-back="goBack"
    >
      <template #right>
        <c-button
          v-if="current"
          size="small"
          variant="text"
          custom-style="padding:0 4px;font-size:13px;"
          @click="managing ? setBatch('menu') : navigate(nodeId, false, true)"
        >{{ managing ? '批量操作' : '编辑' }}</c-button>
      </template>
    </c-navbar>

    <view v-if="!nodeId" class="org-page__card org-page__contact">
      <view class="org-page__team">
        <text class="org-page__avatar">{{ team.name.slice(0, 1) }}</text>
        <text class="org-page__team-name">{{ team.name }}</text>
        <button class="org-page__manage-pill" @click="edit('rename')">
          <c-icon name="list-tree" size="14px" color="#1677ff" />
          <text>管理</text>
        </button>
      </view>
      <view class="org-page__certification">
        <text>企业需要认证</text>
        <view class="org-page__badge">
          <c-icon name="circle-alert" size="15px" color="#ed8425" />
          <text>未认证</text>
        </view>
      </view>
      <c-cell
        title="组织架构"
        left-icon="users"
        :arrow="true"
        :bordered="false"
        @click="navigate(team.id)"
      />
    </view>

    <view v-else-if="current" class="org-page__directory">
      <view class="org-page__search">
        <c-icon name="search" size="16px" color="#8699b4" />
        <input
          v-model="query"
          class="org-page__search-input"
          confirm-type="search"
          :aria-label="'搜索：' + current.name"
          :placeholder="'搜索：' + current.name"
          placeholder-style="color:#8699b4;"
        />
        <button
          v-if="query"
          class="org-page__search-clear"
          aria-label="清空搜索"
          @click="query = ''"
        >
          <c-icon name="x" size="14px" color="#8699b4" />
        </button>
      </view>
      <view v-if="noMatches" class="org-page__card org-page__no-results">
        <view class="org-page__no-results-icon">
          <c-icon name="search-x" size="23px" color="#8699b4" />
        </view>
        <text>未找到匹配部门或成员</text>
      </view>
      <view v-else class="org-page__card org-page__results">
        <text v-if="managing" class="org-page__section-name">
          {{ nodeId === team.id ? '通讯录' : current.name }}
        </text>
        <view v-else-if="!keyword" class="org-page__trail">
          <view
            v-for="(item, index) in trail"
            :key="item.id"
            class="org-page__crumb"
          >
            <c-icon
              v-if="index"
              name="chevron-right"
              size="14px"
              color="#b9c3cf"
            />
            <button
              v-if="item.id !== nodeId"
              class="org-page__ancestor"
              @click="goToAncestor(item.id)"
            >{{ item.name }}</button>
            <text v-else>{{ item.name }}</text>
          </view>
        </view>
        <c-cell
          v-for="child in childRows"
          :key="child.id"
          :title="child.name"
          :arrow="true"
          :bordered="false"
          custom-style="padding:8px 0;min-height:50px;"
          @click="navigate(child.id)"
        >
          <template #left-icon>
            <view class="org-page__folder">
              <c-icon name="folder" size="23px" color="#42a9db" />
            </view>
          </template>
        </c-cell>
        <view
          v-for="member in memberRows"
          :key="member.id"
          class="org-page__member"
        >
          <view class="org-page__portrait">
            <c-icon name="user" size="21px" color="#4478bc" />
          </view>
          <text class="org-page__member-name">{{ member.name }}</text>
          <text v-if="member.role" class="org-page__role">{{ member.role }}</text>
          <button
            v-if="managing"
            class="org-page__member-edit"
            :aria-label="'编辑' + member.name"
            @click="edit('editMember', member)"
          >
            <c-icon name="pencil" size="17px" color="#728397" />
          </button>
        </view>
        <view v-if="!hasContents" class="org-page__empty">
          <c-empty>
            <template #image>
              <view class="org-page__empty-icon">
                <c-icon name="users" size="24px" color="#3b3c43" aria-hidden />
              </view>
            </template>
            <template #description>
              <text v-if="managing" class="org-page__empty-title">暂无成员</text>
              <text v-else class="org-page__empty-description">点击下方按钮添加成员</text>
              <text v-if="managing" class="org-page__empty-hint">可在底栏添加成员或子部门</text>
            </template>
            <template v-if="!managing" #action>
              <c-button
                size="small"
                shape="round"
                theme="primary"
                :icon="{ name: 'plus', size: '14px' }"
                content="添加成员"
                custom-style="margin:0;width:106px;height:32px;max-width:100%;padding:0 12px;"
                @click="edit('member')"
              />
            </template>
          </c-empty>
        </view>
      </view>
    </view>

    <view v-if="current && (managing || hasContents)" class="org-page__dock">
      <view v-if="managing" class="org-page__dock-bar">
        <button class="org-page__dock-action" @click="edit('member')">添加成员</button>
        <button class="org-page__dock-action" @click="edit('department')">添加子部门</button>
        <button
          v-if="nodeId !== team.id"
          class="org-page__dock-action"
          @click="edit('rename')"
        >部门设置</button>
      </view>
      <button v-else class="org-page__invite" @click="edit('invite')">
        <view class="org-page__invite-icon">
          <c-icon name="plus" size="15px" color="#fff" />
        </view>
        <text>邀请成员</text>
      </button>
    </view>

    <c-popup
      :visible="!!editor || (!!batch && batch !== 'menu')"
      placement="bottom"
      custom-style="--td-popup-border-radius:20px;overflow:hidden;"
      @visible-change="editor ? closeEditor() : setBatch('')"
    >
      <view class="org-page__editor">
        <view class="org-page__handle" aria-hidden="true" />
        <view class="org-page__editor-head">
          <text class="org-page__editor-title">
            {{ editor ? editTitle : batchTitle }}
          </text>
          <button
            class="org-page__editor-close"
            aria-label="关闭"
            @click="editor ? closeEditor() : setBatch('')"
          >
            <c-icon name="x" size="19px" color="#8699b4" />
          </button>
        </view>
        <view v-if="editor === 'deleteDepartment'" class="org-page__editor-body">
          <view class="org-page__batch-warning org-page__delete-summary">
            <text class="org-page__warning-title">确定删除「{{ current?.name }}」？</text>
            <text>直属成员（{{ directMembers.length }} 人）和本部门的示例邀请（{{ directInvites.length }} 条）将移交给上级「{{ receivingParent?.name }}」。</text>
            <text v-if="children.length">直属子部门（{{ children.length }} 个）也将上移一级，子部门内的成员仍归原部门。</text>
            <text>删除后无法撤销。</text>
          </view>
          <text v-if="error" class="org-page__error">{{ error }}</text>
          <view class="org-page__batch-actions">
            <button class="org-page__sheet-btn" @click="closeEditor">取消</button>
            <button class="org-page__sheet-btn org-page__sheet-btn--danger" @click="deleteDepartment">
              确认删除部门
            </button>
          </view>
        </view>
        <view v-else-if="editor" class="org-page__editor-body">
          <view v-if="editor === 'invite'" class="org-page__invite-details">
            <text>邀请至{{ current?.name }}，仅记录本地示例邀请。</text>
            <text v-if="inviteNames">已记录：{{ inviteNames }}</text>
          </view>
          <view class="org-page__field">
            <c-input
              v-model:value="draft"
              :label="editLabel"
              :placeholder="'请输入' + editLabel"
              :maxlength="40"
              :borderless="true"
              align="right"
              custom-style="padding:12px 14px;--td-input-label-width:auto;"
            />
          </view>
          <text v-if="error" class="org-page__error">{{ error }}</text>
          <c-button
            block
            theme="primary"
            custom-style="height:44px;border-radius:10px;background:#1677ff;border-color:#1677ff;"
            @click="save"
          >{{ editor === 'invite' ? '记录邀请' : '保存' }}</c-button>
          <button
            v-if="editor === 'rename' && managing && current && current.id !== team.id"
            class="org-page__sheet-btn org-page__delete-entry"
            @click="requestDepartmentDeletion"
          >删除部门</button>
        </view>
        <view v-else-if="batch && batch !== 'menu'" class="org-page__editor-body">
          <view v-if="emptyBatch" class="org-page__batch-empty">
            <c-icon name="users" size="30px" color="#759bd1" />
            <text>当前部门及下级没有可操作的成员</text>
          </view>
          <view v-else-if="batch === 'confirmDelete'" class="org-page__batch-warning">
            <text class="org-page__warning-title">确定删除所选的 {{ selected.length }} 名成员？</text>
            <text>删除后无法撤销。</text>
          </view>
          <scroll-view
            v-else
            scroll-y
            class="org-page__batch-scroll"
            :style="{ height: 'min(42vh, ' + (batch === 'destination' ? targets.length : candidates.length) * 62 + 'px)' }"
          >
            <checkbox-group v-if="batch !== 'destination'" @change="updateSelection">
              <label
                v-for="member in candidates"
                :key="member.id"
                class="org-page__candidate"
                :class="{ 'org-page__candidate--selected': selectedIds.includes(member.id) }"
              >
                <checkbox
                  :value="member.id"
                  :checked="selectedIds.includes(member.id)"
                  color="#1677ff"
                />
                <view class="org-page__choice-text">
                  <text>{{ member.name }}</text>
                  <text class="org-page__batch-note">{{ nodes.get(member.departmentId)?.name }}</text>
                </view>
              </label>
            </checkbox-group>
            <radio-group v-else @change="updateTarget">
              <label
                v-for="dept in targets"
                :key="dept.id"
                class="org-page__candidate org-page__target"
                :class="{ 'org-page__candidate--selected': targetId === dept.id }"
              >
                <radio :value="dept.id" :checked="targetId === dept.id" color="#1677ff" />
                <text>{{ dept.name }}</text>
              </label>
            </radio-group>
          </scroll-view>
          <text v-if="batchError" class="org-page__error">{{ batchError }}</text>
          <view class="org-page__batch-actions">
            <button
              v-if="emptyBatch"
              class="org-page__sheet-btn org-page__sheet-btn--primary"
              @click="setBatch('')"
            >知道了</button>
            <template v-else>
              <button class="org-page__sheet-btn" @click="setBatch('')">取消</button>
              <button
                class="org-page__sheet-btn"
                :class="batch === 'confirmDelete' ? 'org-page__sheet-btn--danger' : 'org-page__sheet-btn--primary'"
                @click="advanceBatch"
              >{{ batch === 'destination' ? '确认移动' : batch === 'confirmDelete' ? '确认删除' : '下一步' }}</button>
            </template>
          </view>
        </view>
      </view>
    </c-popup>

    <c-popup
      :visible="batch === 'menu'"
      placement="center"
      custom-style="width:86%;max-width:420px;--td-popup-border-radius:14px;overflow:hidden;"
      @visible-change="setBatch('')"
    >
      <view v-if="batch === 'menu'" class="org-page__batch-menu">
        <button class="org-page__menu-item" @click="setBatch('move')">批量移动员工</button>
        <button class="org-page__menu-item" @click="setBatch('delete')">批量删除成员</button>
      </view>
    </c-popup>
  </view>
</template>

<style scoped>
.org-page {
  box-sizing: border-box;
  min-height: 100vh;
  padding-bottom: calc(16px + env(safe-area-inset-bottom));
  background: #f2f6fc;
  color: #1d2939;
  overflow-wrap: anywhere;
}

.org-page--docked {
  padding-bottom: calc(88px + env(safe-area-inset-bottom));
}

.org-page__card {
  margin: 12px;
  padding: 16px;
  border-radius: 16px;
  background: #fff;
}

.org-page__team,
.org-page__certification,
.org-page__badge,
.org-page__member {
  display: flex;
  align-items: center;
  gap: 10px;
}

.org-page__avatar,
.org-page__folder,
.org-page__portrait {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 9px;
}

.org-page__avatar {
  background: #1677ff;
  color: #fff;
  font-size: 18px;
}

.org-page__team-name {
  flex: 1;
  min-width: 0;
  font-size: 17px;
  font-weight: 600;
}

.org-page__manage-pill,
.org-page__search-clear,
.org-page__editor-close,
.org-page__member-edit {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: #1677ff;
  font-size: 13px;
  line-height: 20px;
}

.org-page__manage-pill::after,
.org-page__search-clear::after,
.org-page__editor-close::after,
.org-page__member-edit::after,
.org-page__dock-action::after,
.org-page__invite::after,
.org-page__menu-item::after {
  border: 0;
}

.org-page__manage-pill {
  gap: 4px;
  min-height: 29px;
  padding: 0 9px;
  border: 1px solid #d8e8ff;
  border-radius: 999px;
  background: #fff;
  box-shadow: 0 1px 4px rgba(22, 65, 130, .08);
}

.org-page__certification {
  justify-content: space-between;
  margin: 14px 0 8px;
  padding: 0 0 14px;
  border-bottom: 1px solid #edf1f6;
  color: #697789;
  font-size: 13px;
}

.org-page__badge {
  gap: 4px;
}

.org-page__search {
  display: flex;
  align-items: center;
  box-sizing: border-box;
  height: 40px;
  gap: 8px;
  margin: 12px;
  padding: 0 14px;
  border: 1px solid #e0eaf8;
  border-radius: 999px;
  background: #fff;
  box-shadow: 0 2px 8px -2px rgba(22, 65, 130, .06), 0 1px 2px rgba(15, 38, 78, .04);
}

.org-page__search-input {
  flex: 1;
  min-width: 0;
  height: 38px;
  color: #162032;
  font-size: 14px;
}

.org-page__search-clear {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #f1f5fb;
}

.org-page__no-results {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 32px 16px;
  color: #162032;
  font-size: 14px;
  text-align: center;
}

.org-page__no-results-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #eff4fb;
}

.org-page__trail,
.org-page__crumb {
  display: flex;
  align-items: center;
  gap: 5px;
}

.org-page__trail {
  flex-wrap: wrap;
  margin: 0 0 6px;
  color: #748093;
  font-size: 14px;
}

.org-page__section-name {
  display: block;
  margin-bottom: 8px;
  color: #748093;
  font-size: 14px;
}

.org-page__crumb {
  min-width: 0;
  min-height: 32px;
}

.org-page__ancestor {
  margin: 0;
  padding: 4px 0;
  border: none;
  background: transparent;
  color: #1769ca;
  font: inherit;
  line-height: 24px;
  white-space: normal;
}

.org-page__ancestor::after {
  border: none;
}

.org-page__folder {
  margin-right: 12px;
  background: #eaf7fd;
}

.org-page__member {
  min-height: 50px;
  gap: 8px;
}

.org-page__portrait {
  background: #eaf1fc;
}

.org-page__member-name {
  min-width: 0;
}

.org-page__member-edit {
  width: 36px;
  height: 36px;
  margin-left: auto;
}

.org-page__role {
  flex: none;
  padding: 2px 6px;
  border-radius: 5px;
  background: #edf5ff;
  color: #1769ca;
  font-size: 11px;
}

.org-page__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box;
  padding: 24px 8px 28px;
  --td-empty-description-margin-top: 12px;
  --td-empty-action-margin-top: 16px;
  --td-button-small-height: 32px;
  --td-button-small-font: 400 13px / 20px var(--td-font-family, sans-serif);
  --td-button-primary-bg-color: #0052D9;
  --td-button-primary-border-color: #0052D9;
}

.org-page__empty-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: #f6f6f7;
}

.org-page__empty-title {
  display: block;
  color: #1d2939;
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
}

.org-page__empty-description {
  display: block;
  color: #86909c;
  font-size: 14px;
  font-weight: 400;
  line-height: 22px;
}

.org-page__empty-hint {
  display: block;
  margin-top: 8px;
  color: #748093;
  font-size: 13px;
  line-height: 20px;
}

.org-page__dock {
  position: fixed;
  z-index: 5;
  left: 0;
  right: 0;
  bottom: 0;
  box-sizing: border-box;
  padding: 10px 16px calc(10px + env(safe-area-inset-bottom));
  background: #f2f6fc;
}

.org-page__dock-bar,
.org-page__invite {
  display: flex;
  align-items: center;
  box-sizing: border-box;
  width: 100%;
  min-height: 48px;
  margin: 0;
  border: 1px solid #e7eef7;
  border-radius: 24px;
  background: #fff;
  box-shadow: 0 2px 8px rgba(37, 66, 103, .07);
}

.org-page__dock-action,
.org-page__menu-item {
  margin: 0;
  border: 0;
  background: transparent;
  color: #1677ff;
  font-size: 14px;
  line-height: 22px;
}

.org-page__dock-action {
  flex: 1;
  min-width: 0;
  padding: 2px 4px;
  border-radius: 0;
}

.org-page__dock-action + .org-page__dock-action {
  border-left: 1px solid #e1e8f0;
}

.org-page__invite {
  gap: 12px;
  padding: 0 18px;
  color: #1d2939;
  font-size: 15px;
}

.org-page__invite-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 21px;
  height: 21px;
  border-radius: 50%;
  background: #0aa563;
}

.org-page__invite-details,
.org-page__choice-text {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.org-page__invite-details,
.org-page__batch-note {
  color: #697789;
  font-size: 13px;
}

.org-page__batch-menu {
  padding: 8px 0;
}

.org-page__menu-item {
  width: 100%;
  padding: 13px 22px;
  color: #162032;
  text-align: left;
  font-size: 16px;
}

.org-page__batch-empty,
.org-page__batch-warning {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
  border-radius: 12px;
  color: #526783;
  background: #f2f6fc;
  font-size: 14px;
  line-height: 22px;
}

.org-page__batch-empty {
  align-items: center;
  padding: 24px 12px;
  text-align: center;
}

.org-page__warning-title {
  color: #25374f;
  font-size: 15px;
  font-weight: 600;
}

.org-page__delete-summary {
  max-height: 40vh;
  overflow-y: auto;
}

.org-page__candidate {
  display: flex;
  align-items: center;
  gap: 10px;
  box-sizing: border-box;
  min-height: 56px;
  margin-bottom: 6px;
  padding: 6px 12px;
  border: 1px solid #e1eaf7;
  border-radius: 10px;
  background: #f7faff;
  color: #1d2939;
  font-size: 15px;
}

.org-page__candidate--selected {
  border-color: #85b6ff;
  background: #eaf3ff;
}

.org-page__batch-actions {
  display: flex;
  gap: 10px;
}

.org-page__sheet-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  flex: 1;
  min-width: 0;
  min-height: 44px;
  margin: 0;
  padding: 8px 12px;
  border: 1px solid #d6e4f5;
  border-radius: 10px;
  background: #f2f6fc;
  color: #38577b;
  font-size: 15px;
  line-height: 22px;
}

.org-page__sheet-btn::after {
  border: 0;
}

.org-page__sheet-btn--primary {
  border-color: #1677ff;
  background: #1677ff;
  color: #fff;
}

.org-page__sheet-btn--danger {
  border-color: #c53d45;
  background: #c53d45;
  color: #fff;
}

.org-page__delete-entry {
  align-self: stretch;
  border-color: #f3d2d3;
  background: #fff6f5;
  color: #b63d42;
}

.org-page__editor {
  padding-top: 8px;
  background: #fff;
}

.org-page__handle {
  width: 36px;
  height: 4px;
  margin: 0 auto;
  border-radius: 4px;
  background: #d7e4f2;
}

.org-page__editor-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 12px 8px 16px;
  border-bottom: 1px solid #e9f0f9;
}

.org-page__editor-title {
  color: #162032;
  font-size: 17px;
  font-weight: 600;
}

.org-page__editor-close {
  width: 32px;
  height: 32px;
}

.org-page__editor-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 14px 16px 20px;
}

.org-page__field {
  overflow: hidden;
  border: 1px solid #e0eaf8;
  border-radius: 12px;
}

.org-page__error {
  color: #c23934;
  font-size: 13px;
}
</style>
