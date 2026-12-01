<script setup lang="ts">
import { getCurrentInstance, onMounted, onUnmounted, ref } from 'vue'
import { onBackPress, onHide, onTabItemTap } from '@dcloudio/uni-app'
import { activeTabPath, isTab, openDestination, sections, tabs, type Destination } from '../navigation'

const props = defineProps<{
  current: Destination
  scrollAnchor?: string
  scrollTarget?: number
}>()
const emit = defineEmits<{ 'content-scroll': [top: number] }>()
const drawerOpen = ref(false)
const groupOpen = ref(true)
const headerStyle = ref<Record<string, string>>({})

function closeDrawer() {
  drawerOpen.value = false
}

// Each page owns its shell. Register page events on that page, including cached tabs.
const page = getCurrentInstance()?.parent
onHide(closeDrawer, page)
onTabItemTap(closeDrawer, page)
onBackPress(() => {
  if (!drawerOpen.value) return false
  closeDrawer()
  return true
}, page)

// #ifdef MP-WEIXIN
function fitWeChatHeader() {
  const { statusBarHeight, windowWidth } = uni.getWindowInfo()
  const capsule = uni.getMenuButtonBoundingClientRect()
  headerStyle.value = {
    paddingTop: (statusBarHeight || 0) + 'px',
    paddingRight: (capsule.width > 0 ? windowWidth - capsule.left + 8 : 104) + 'px',
  }
}
fitWeChatHeader()
onMounted(() => uni.onWindowResize(fitWeChatHeader))
onUnmounted(() => uni.offWindowResize(fitWeChatHeader))
// #endif

// #ifdef H5
function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') closeDrawer()
}
onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
// #endif

function go(target: Destination) {
  closeDrawer()
  openDestination(props.current, target)
}

function goToTab(path: string) {
  closeDrawer()
  uni.switchTab({ url: '/' + path })
}
</script>

<template>
  <view class="shell">
    <view class="header" :style="headerStyle">
      <view class="brand">
        <image class="brand-mark" src="/static/navigation/brand.png" mode="aspectFit" aria-hidden="true" />
        <text>城建 UI</text>
      </view>
      <button class="menu-toggle" :aria-label="drawerOpen ? '关闭菜单' : '打开菜单'"
        :aria-expanded="drawerOpen" @tap="drawerOpen = !drawerOpen">
        <image class="toggle-icon" :src="drawerOpen ? '/static/navigation/close.png' : '/static/navigation/menu.png'" />
      </button>
    </view>

    <view class="middle">
      <scroll-view class="page-scroll" :scroll-y="!drawerOpen" :aria-hidden="drawerOpen"
        :scroll-into-view="scrollAnchor" :scroll-top="scrollTarget" scroll-with-animation
        @scroll="emit('content-scroll', $event.detail.scrollTop)">
        <view :id="current + '-top'" class="page-content"><slot :covered="drawerOpen" /></view>
      </scroll-view>
      <view v-if="drawerOpen" class="drawer-layer">
        <scroll-view scroll-y class="drawer" aria-label="侧边导航">
          <view class="drawer-items">
            <button class="menu-row" :class="{ selected: current === 'home' }" @tap="go('home')">
              <image class="menu-icon" src="/static/navigation/workbench.png" /><text>工作台</text>
            </button>
            <button class="menu-row" :class="{ selected: current === 'projects' }" @tap="go('projects')">
              <image class="menu-icon" src="/static/navigation/projects.png" /><text>项目管理</text>
            </button>
            <button class="menu-row group-row" :aria-expanded="groupOpen" @tap="groupOpen = !groupOpen">
              <image class="menu-icon" src="/static/navigation/lab.png" /><text>城建ui试验</text>
              <image class="expand-icon" :class="{ folded: !groupOpen }" src="/static/navigation/expand.png" />
            </button>
            <view v-if="groupOpen" class="sub-menu">
              <button v-for="item in sections" :key="item.id" class="sub-row"
                :class="{ selected: current === item.id }" :aria-label="item.label + '，' + item.example"
                @tap="go(item.id)">
                <image class="bullet" :src="current === item.id ? '/static/navigation/bullet-selected.png' : '/static/navigation/bullet.png'" />
                <text>{{ item.label }}</text>
              </button>
            </view>
          </view>
        </scroll-view>
        <view class="backdrop" aria-label="关闭侧栏" @tap="closeDrawer" />
      </view>
    </view>

    <!-- uni-app shows its native tab bar on the three tab pages. -->
    <view v-if="!isTab(current)" class="detail-tabs" aria-label="底部导航">
      <button v-for="tab in tabs" :key="tab.pagePath" class="tab"
        :class="{ 'tab-active': activeTabPath(current) === tab.pagePath }" @tap="goToTab(tab.pagePath)">
        <image class="tab-icon" :src="'/' + (activeTabPath(current) === tab.pagePath ? tab.selectedIconPath : tab.iconPath)" />
        <text>{{ tab.text }}</text>
      </button>
    </view>
  </view>
</template>

<style scoped>
.shell {
  position: fixed;
  top: var(--window-top, 0px);
  right: 0;
  bottom: var(--window-bottom, 0px);
  left: 0;
  display: flex;
  flex-direction: column;
  background: #f5f7fa;
  color: #182536;
}
.header {
  box-sizing: content-box;
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  height: 60px;
  padding: var(--status-bar-height, 0px) 16px 0 18px;
  border-bottom: 1px solid #e0e6ee;
  background: #fff;
}
/* #ifdef H5 */
.header { padding-top: env(safe-area-inset-top, 0px); }
/* #endif */
/* #ifdef MP-WEIXIN */
.header { height: 44px; }
/* #endif */
.brand { display: flex; align-items: center; gap: 6px; font-size: 18px; font-weight: 700; }
.brand-mark { width: 28px; height: 28px; }
.menu-toggle, .menu-row, .sub-row, .tab {
  margin: 0; padding: 0; border: 0; background: transparent; font: inherit; line-height: 1.4;
}
.menu-toggle::after, .menu-row::after, .sub-row::after, .tab::after { border: 0; }
.menu-toggle {
  display: flex; align-items: center; justify-content: center; width: 40px; height: 40px;
  border: 1px solid #e2e7ef; border-radius: 7px;
}
.toggle-icon { width: 20px; height: 20px; }
.middle { position: relative; flex: 1; min-height: 0; overflow: hidden; }
.page-scroll { height: 100%; }
.page-content { box-sizing: border-box; max-width: 720px; margin: 0 auto; padding: 24px 16px 32px; }
.drawer-layer { position: absolute; inset: 0; z-index: 3; display: flex; }
.backdrop { flex: 1; background: rgba(25, 32, 43, .28); }
.drawer {
  position: relative; flex: none; box-sizing: border-box; width: 59%; min-width: 208px; max-width: 300px;
  height: 100%; background: #fff; box-shadow: 2px 0 6px rgba(30, 48, 73, .13);
}
.drawer-items { padding: 8px 14px 16px; }
.menu-row, .sub-row {
  display: flex; align-items: center; width: 100%; border-radius: 8px; text-align: left;
}
.menu-row { min-height: 44px; padding: 0 8px; gap: 12px; font-size: 15px; color: #34465c; }
.menu-icon { flex: none; width: 17px; height: 17px; }
.group-row { color: #2563eb; }
.expand-icon { width: 14px; height: 14px; margin-left: auto; }
.folded { transform: rotate(-90deg); }
.sub-menu { padding-left: 10px; }
.sub-row { min-height: 42px; padding: 0 12px 0 17px; gap: 14px; font-size: 14px; color: #53667d; }
@media (max-width: 350px) {
  .drawer-items { padding-right: 8px; }
  .sub-row { padding-right: 4px; gap: 10px; }
}
.bullet { flex: none; width: 8px; height: 8px; }
.selected { background: #edf3ff; color: #2563eb; font-weight: 600; }
.detail-tabs {
  display: flex; flex: none; padding-bottom: env(safe-area-inset-bottom, 0px);
  border-top: 1px solid #e5e9ef; background: #fff;
}
.tab {
  display: flex; flex: 1; flex-direction: column; align-items: center; justify-content: center;
  height: 56px; gap: 3px; color: #192332; font-size: 11px;
}
.tab-icon { width: 21px; height: 21px; }
.tab-active { color: #0052d9; }
</style>
