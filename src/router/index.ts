import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import type { IconName } from '../components/icons/types'
import WorkspaceView from '../views/WorkspaceView.vue'
import TestChengJianUIView from '../views/ChengjianUiTestView.vue'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    description?: string
    menu?: { label: string; icon: IconName }
  }
}

// Only routes with menu metadata are displayed in the sidebar, in this order.
export const routes: RouteRecordRaw[] = [
    { path: '/', name: 'home', component: WorkspaceView, meta: { title: '工作台', menu: { label: '工作台', icon: 'grid' }, description: '查看工作概览，快速进入常用功能。' } },
    { path: '/projects', name: 'projects', component: WorkspaceView, meta: { title: '项目管理', menu: { label: '项目管理', icon: 'folder' }, description: '集中管理项目基本信息与建设情况。' } },
    { path: '/progress', name: 'progress', component: WorkspaceView, meta: { title: '建设进度', menu: { label: '建设进度', icon: 'chart' }, description: '跟踪建设任务与项目进展。' } },
    { path: '/documents', name: 'documents', component: WorkspaceView, meta: { title: '资料中心', menu: { label: '资料中心', icon: 'document' }, description: '归集和查阅项目相关资料。' } },
    { path: '/settings', name: 'settings', component: WorkspaceView, meta: { title: '系统设置', menu: { label: '系统设置', icon: 'settings' }, description: '管理系统配置与偏好设置。' } },
    {
      path: '/testCJui',
      name: 'testCJui',
      redirect: { name: 'testCJui-navigation-layout' },
      meta: { title: '城建ui试验', menu: { label: '城建ui试验', icon: 'settings' } },
      children: [
        // { path: 'basic', name: 'testCJui-basic', component: TestChengJianUIView, meta: { title: '基础组件', menu: { label: '基础组件', icon: 'grid' } } },
        // { path: 'form-selection', name: 'testCJui-form-selection', component: () => import('../views/FormSelectionView.vue'), meta: { title: '表单选择', menu: { label: '表单选择', icon: 'document' } } },
        { path: 'navigation-layout', name: 'testCJui-navigation-layout', component: () => import('../views/NavigationLayout.vue'), meta: { title: '基础、布局、导航', menu: { label: '基础、布局、导航', icon: 'document' } } },
        { path: 'foundation-web-ui-two', name: 'foundation-web-ui-two', component: () => import('../views/foundationWebUiTwo.vue'), meta: { title: '输入', menu: { label: '输入', icon: 'document' } } },
        { path: 'foundation-web-ui-three', name: 'foundation-web-ui-three', component: () => import('../views/foundationWebUiThree.vue'), meta: { title: '数据展示', menu: { label: '数据展示', icon: 'document' } } },
        { path: 'foundation-web-ui-four', name: 'foundation-web-ui-four', component: () => import('../views/foundationWebUiFour.vue'), meta: { title: '消息提示', menu: { label: '消息提示', icon: 'document' } } },
        { path: 'foundation-web-ui-five', name: 'foundation-web-ui-five', component: () => import('../views/foundationWebUiFive.vue'), meta: { title: '智能对话', menu: { label: '智能对话', icon: 'document' } } },
        { path: 'foundation-web-ui-six', name: 'foundation-web-ui-six', component: () => import('../views/foundationWebUiSix.vue'), meta: { title: '业务组件', menu: { label: '业务组件', icon: 'document' } } },
        { path: 'foundation-web-ui-seven', name: 'foundation-web-ui-seven', component: () => import('../views/foundationWebUiSeven.vue'), meta: { title: 'foundation-web-chat测试', menu: { label: '消息提示', icon: 'document' } } },
      ],
    },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
