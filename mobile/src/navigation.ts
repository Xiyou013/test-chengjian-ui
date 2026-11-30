import pages from './pages.json'

export const tabs = pages.tabBar.list

export const sections = [
  { id: 'layout', label: '基础、布局、导航', example: '分栏布局' },
  { id: 'input', label: '输入', example: '文本输入框' },
  { id: 'data', label: '数据展示', example: '进度条' },
  { id: 'toast', label: '消息提示', example: '轻提示' },
  { id: 'chat', label: '智能对话', example: '对话消息' },
  { id: 'dialog', label: '消息提示', example: '确认弹窗' },
] as const

export type SectionId = (typeof sections)[number]['id']
export type TabId = 'home' | 'components' | 'api'
export type Destination = TabId | 'projects' | SectionId

const tabPaths: Record<TabId, string> = {
  home: 'pages/index/index',
  components: 'pages/components/index',
  api: 'pages/api/index',
}

export function isTab(id: Destination): id is TabId {
  return id === 'home' || id === 'components' || id === 'api'
}

export function activeTabPath(id: Destination) {
  if (isTab(id)) return tabPaths[id]
  return id === 'projects' ? tabPaths.home : tabPaths.components
}

export function openDestination(from: Destination, to: Destination) {
  if (from === to) return
  if (isTab(to)) {
    uni.switchTab({ url: '/' + tabPaths[to] })
    return
  }

  const url = to === 'projects' ? '/pages/projects/index' : '/pages/components/detail?id=' + to
  if (isTab(from)) uni.navigateTo({ url })
  else uni.redirectTo({ url })
}
