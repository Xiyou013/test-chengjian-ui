import pages from './pages.json'

export const tabs = pages.tabBar.list

const sectionEntries = [
  { id: 'layout', example: '分栏布局' },
  { id: 'input', example: '文本输入框' },
  { id: 'data', example: '进度条' },
  { id: 'toast', example: '轻提示' },
  { id: 'chat', example: '对话消息' },
  { id: 'business', example: '业务示例' },
  { id: 'organizational', example: '组织架构' },
  { id: 'richText', example: '文档富文本' },
  { id: 'dialog', example: '确认弹窗' },
] as const

export const sections = sectionEntries.map(section => ({
  ...section,
  label: pages.pages.find(page => page.path === `pages/components/${section.id}`)?.style.navigationBarTitleText ?? section.id,
}))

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

  const url = to === 'projects' ? '/pages/projects/index' : `/pages/components/${to}`
  if (isTab(from)) uni.navigateTo({ url })
  else uni.redirectTo({ url })
}
