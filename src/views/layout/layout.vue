<template>
  <el-container class="layout-container">
<!-- 左侧导航栏 -->
    <el-aside
        :width="isCollapse ? '64px' : '200px'"
        class="aside-menu"
        @mouseenter="handleMouseEnter"
        @mouseleave="handleMouseLeave"
        :style="{backgroundColor : menuBg}"
    >
<!-- 导航栏logo -->
      <div class="logo-area" :style="{ backgroundColor : logoBg}">
        <transition name="fade-scale">
          <el-icon v-if="logoVisible" size="28">
            <img src="../../assets/icons/logo.png" alt="logo" width="32px"/>
          </el-icon>
        </transition>

        <transition name="fade-scale">
          <span v-show="!isCollapse" class="logo-text" :style="{color : logoText}">Flow Work</span>
        </transition>
      </div>
<!-- 导航栏菜单 -->
      <el-menu
          :collapse="isCollapse"
          :collapse-transition="false"
          :default-active="$route.path"
          :unique-opened="true"
          :background-color="menuBg"
          :text-color="menuText"
          router
          class="el-menu-vertical"
      >
<!-- 1. 首页 -->
        <el-menu-item index="/index">
            <el-icon><HomeIcon class="nav-icon"/></el-icon>
            <span>首页</span>
        </el-menu-item>

<!-- 2. 系统管理 -->
        <el-sub-menu index="/system" :style="{backgroundColor : menuBg}" v-if="roles?.some(role => ['ROLE_ADMIN', 'ROLE_DEPT', 'ROLE_COMPANY'].includes(role))">
          <template #title>
            <el-icon><SystemIcon class="nav-icon" /></el-icon>
            <span>系统管理</span>
          </template>
          <el-menu-item index="/system/user" v-if="roles?.some(role => ['ROLE_ADMIN', 'ROLE_DEPT', 'ROLE_COMPANY'].includes(role))">
            <el-icon><UserIcon style="width: 0.8rem;height: 0.8rem" /></el-icon>
            <span>用户管理</span>
          </el-menu-item>
          <el-menu-item index="/system/role" v-if="roles?.some(role => ['ROLE_ADMIN'].includes(role))">
            <el-icon><RoleIcon style="width: 1.2rem;height: 1.2rem" /></el-icon>
            <span>角色管理</span>
          </el-menu-item>
          <el-menu-item index="/system/dept" v-if="roles?.some(role => ['ROLE_ADMIN'].includes(role))">
            <el-icon><DeptIcon style="width: 1.2rem;height: 1.2rem" /></el-icon>
            <span>部门管理</span>
          </el-menu-item>
          <el-menu-item index="/system/post" v-if="roles?.some(role => ['ROLE_ADMIN'].includes(role))">
            <el-icon><PostIcon class="nav-icon" /></el-icon>
            <span>岗位管理</span>
          </el-menu-item>

          <el-sub-menu index="/system/log" v-if="roles?.some(role => ['ROLE_ADMIN'].includes(role))">
            <template #title>
              <el-icon><LogIcon style="width: 1.2rem;height: 1.2rem" /></el-icon>
              <span>日志管理</span>
            </template>
            <el-menu-item index="/system/log/operation"><el-icon><OperationIcon class="nav-icon" /></el-icon>操作日志</el-menu-item>
            <el-menu-item index="/system/log/login"><el-icon><LoginIcon class="nav-icon" /></el-icon>登录日志</el-menu-item>
          </el-sub-menu>
        </el-sub-menu>

<!-- 3. 工作流 -->
        <el-sub-menu index="3" :style="{backgroundColor : menuBg}">
          <template #title>
            <el-icon><FlowWorkIcon class="nav-icon" /></el-icon>
            <span>工作流</span>
          </template>

          <el-sub-menu index="3-1" v-if="roles?.some(role => ['ROLE_ADMIN', 'ROLE_DEPT', 'ROLE_COMPANY'].includes(role))">
            <template #title>
              <el-icon><ManageIcon class="nav-icon" /></el-icon>
              <span>流程管理</span>
            </template>
            <el-menu-item index="/workflow/process/model"><el-icon><ModelIcon class="nav-icon" /></el-icon>模型管理</el-menu-item>
            <el-menu-item index="/workflow/process/definition"><el-icon><DefinitionIcon class="nav-icon" /></el-icon>流程定义</el-menu-item>
            <el-menu-item index="/workflow/process/rule"><el-icon><RuleIcon class="nav-icon" /></el-icon>业务规则</el-menu-item>
            <el-menu-item index="/workflow/process/form"><el-icon><FormIcon style="width: 1.2rem;height: 1.2rem"/></el-icon>表单管理</el-menu-item>
          </el-sub-menu>

          <el-menu-item index="/workflow/todo"><el-icon><TodoIcon style="width: 1.2rem;height: 1.2rem"/></el-icon>待办任务</el-menu-item>
          <el-menu-item index="/workflow/done"><el-icon><DoneIcon class="nav-icon"/></el-icon>已办任务</el-menu-item>
          <el-menu-item index="/workflow/running"><el-icon><RunningIcon class="nav-icon" /></el-icon>运行中实例</el-menu-item>
          <el-menu-item index="/workflow/finished"><el-icon><FinishedIcon class="nav-icon" /></el-icon>已完成实例</el-menu-item>
          <el-menu-item index="/workflow/notice"><el-icon><NoticeIcon class="nav-icon" /></el-icon>消息通知</el-menu-item>
        </el-sub-menu>

<!-- 4. 个人待办 -->
        <el-sub-menu index="4" :style="{backgroundColor : menuBg}">
          <template #title>
            <el-icon><PersonalIcon style="width: 1.2rem;height: 1.2rem"/></el-icon>
            <span>个人待办</span>
          </template>
          <el-menu-item index="/personal/todo"><el-icon><MyToDoIcon class="nav-icon" /></el-icon>待办任务</el-menu-item>
          <el-menu-item index="/personal/done"><el-icon><MyFinishIcon style="width: 1.5rem;height: 1.5rem"/></el-icon>已办任务</el-menu-item>
        </el-sub-menu>
      </el-menu>
    </el-aside>

<!-- 右侧内容区 -->
    <el-container class="main-container">
      <el-header class="layout-header">
        <div class="header-left">
<!--面包屑-->
          <Breadcrumb style="margin-left: 10px"/>
        </div>
<!--顶部右侧功能区-->
        <div class="header-right">
<!-- 搜索 -->
          <div class="search-box" :class="{ active: searchActive }">
            <el-icon class="search-icon" @click="toggleSearch"><SearchIcon class="nav-icon" /></el-icon>
            <transition name="slide-fade">
              <input
                  v-if="searchActive"
                  v-model="searchKeyword"
                  @blur="closeSearch"
                  class="search-input"
                  placeholder="Search"
                  ref="searchInput"
              />
            </transition>
          </div>

<!-- GitHub -->
          <el-tooltip content="项目作者地址" placement="bottom" effect="dark">
            <el-icon class="header-icon github" @click="goToGithub">
              <svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="currentColor">
                <path d="M512 42.666667A464.64 464.64 0 0 0 42.666667 502.186667 460.373333 460.373333 0 0 0 363.52 938.666667c23.466667 4.266667 32-9.813333 32-22.186667v-78.08c-130.56 27.733333-158.293333-61.44-158.293333-61.44a122.026667 122.026667 0 0 0-52.053334-67.413333c-42.666667-28.16 3.413333-27.733333 3.413334-27.733334a98.56 98.56 0 0 1 71.68 47.36 101.12 101.12 0 0 0 136.533333 37.973334 99.413333 99.413333 0 0 1 29.866667-61.44c-104.106667-11.52-213.333333-50.773333-213.333334-226.986667a177.066667 177.066667 0 0 1 47.36-124.16 161.28 161.28 0 0 1 4.693334-121.173333s39.68-12.373333 128 46.933333a455.68 455.68 0 0 1 234.666666 0c89.6-59.306667 128-46.933333 128-46.933333a161.28 161.28 0 0 1 4.693334 121.173333A177.066667 177.066667 0 0 1 810.666667 477.866667c0 176.64-110.08 215.466667-213.333334 226.986666a106.666667 106.666667 0 0 1 32 85.333334v125.866666c0 14.933333 8.533333 26.88 32 22.186667A460.8 460.8 0 0 0 981.333333 502.186667 464.64 464.64 0 0 0 512 42.666667" />
              </svg>
            </el-icon>
          </el-tooltip>

<!-- 通知铃铛 -->
          <el-badge :value="99" class="notification-badge">
            <el-popover placement="bottom-end" :width="360" trigger="click">
              <template #reference>
                <el-icon class="header-icon bell"><Bell /></el-icon>
              </template>
              <div class="notification-panel">
                <div class="notification-title">通知中心</div>
                <div v-for="i in 6" :key="i" class="notification-item">
                  <el-avatar :size="36" :icon="UserFilled" />
                  <div class="item-content">
                    <div class="item-title">用户{{ i }} 提交了审批</div>
                    <div class="item-time">{{ i }} 分钟前</div>
                  </div>
                </div>
                <div class="notification-footer">
                  <router-link to="/workflow/notice">查看所有通知 →</router-link>
                </div>
              </div>
            </el-popover>
          </el-badge>

<!-- 用户下拉菜单 -->
          <el-dropdown trigger="click" @command="handleCommand">
            <span class="user-info">
              <el-avatar shape="square" :size="38" class="user-avatar"
                         src="https://cube.elemecdn.com/0/88/83b9c1c3b9da7a5e8d8a9c3b9da7a5e8jpeg.jpeg" />
              <span class="username">Admin</span>
              <el-icon class="arrow"><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">个人中心</el-dropdown-item>
                <el-dropdown-item command="theme">布局设置</el-dropdown-item>
                <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      <el-header class="header-tag">
<!--标签页-->
        <LayoutTabs style="margin-bottom: -16px;margin-left: 10px"/>
      </el-header>
      <el-main class="layout-main">
<!--主体内容-->
        <router-view style="height: 100%;"/>
      </el-main>
    </el-container>

    <!-- 主题抽屉 -->
    <el-drawer v-model="themeDrawer" direction="rtl" size="320px" :show-close="false" :with-header="false">
      <div class="drawer-content">
        <h3>主题风格</h3>
        <div class="theme-options">
          <div class="theme-item" :class="{ active: theme === 'dark' }" @click="setTheme('dark')">
            <div class="theme-preview">
              <DrawerIcon class="theme-icon"/>
              <el-icon v-if="theme === 'dark'" class="check-icon"><Select /></el-icon>
            </div>
            <span>深色模式</span>
          </div>
          <div class="theme-item" :class="{ active: theme === 'light' }" @click="setTheme('light')">
            <div class="theme-preview">
              <LightIcon class="theme-icon"/>
              <el-icon v-if="theme === 'light'" class="check-icon"><Select /></el-icon>
            </div>
            <span>浅色模式</span>
          </div>
        </div>
      </div>
    </el-drawer>

    <transition name="fade">
      <div v-if="themeDrawer" class="drawer-overlay" @click="themeDrawer = false"></div>
    </transition>
  </el-container>
</template>

<script setup>
import { ref, nextTick, onMounted, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { Bell, UserFilled, ArrowDown,  Select } from '@element-plus/icons-vue'
import { useTabsStore } from '@/store/modules/tabs.js'
import LayoutTabs from '@/components/LayoutTabs/index.vue'


import HomeIcon from '@/assets/icons/nav/home.svg?component'
import SearchIcon from '@/assets/icons/nav/search.svg?component'
import MyToDoIcon from '@/assets/icons/nav/myToDo.svg?component'
import MyFinishIcon from '@/assets/icons/nav/myFinish.svg?component'
import PersonalIcon from '@/assets/icons/nav/personal.svg?component'
import NoticeIcon from '@/assets/icons/nav/notice.svg?component'
import FlowWorkIcon from '@/assets/icons/nav/flowFork.svg?component'
import SystemIcon from '@/assets/icons/nav/system.svg?component'
import UserIcon from '@/assets/icons/nav/user.svg?component'
import RoleIcon from '@/assets/icons/nav/role.svg?component'
import DeptIcon from '@/assets/icons/nav/dept.svg?component'
import ModelIcon from '@/assets/icons/nav/model.svg?component'
import DesignIcon from '@/assets/icons/nav/design.svg?component'
import OperationIcon from '@/assets/icons/nav/operate.svg?component'
import PostIcon from '@/assets/icons/nav/briefcase.svg?component'
import LogIcon from '@/assets/icons/nav/log.svg?component'
import LoginIcon from '@/assets/icons/nav/login.svg?component'
import DefinitionIcon from '@/assets/icons/nav/definition.svg?component'
import RuleIcon from '@/assets/icons/nav/rule.svg?component'
import FormIcon from '@/assets/icons/nav/form.svg?component'
import BusinessIcon from '@/assets/icons/nav/business.svg?component'
import MyFormIcon from '@/assets/icons/nav/myForm.svg?component'
import TodoIcon from '@/assets/icons/nav/toDo.svg?component'
import DoneIcon from '@/assets/icons/nav/done.svg?component'
import RunningIcon from '@/assets/icons/nav/running.svg?component'
import FinishedIcon from '@/assets/icons/nav/finished.svg?component'
import ManageIcon from '@/assets/icons/nav/manage.svg?component'
import DrawerIcon from '@/assets/icons/dark.svg?component'
import LightIcon from '@/assets/icons/light.svg?component'
import Breadcrumb from '@/components/Breadcrumb/index.vue'

const roles = JSON.parse(localStorage.getItem('roles') || '[]')

const route = useRoute()
const router = useRouter()
const tabsStore = useTabsStore()

watch(
    () => route.fullPath,
    () => {
      // 排除不需要 Tabs 的路由
      if (route.meta.hideTab) return

      tabsStore.addTab(route)
    },
    { immediate: true }
)

const isCollapse = ref(true)
const logoVisible = ref(true)
const timer = ref(null)
const theme = ref(localStorage.getItem('theme') || 'dark')
const themeDrawer = ref(false)
const searchActive = ref(false)
const searchKeyword = ref('')
const searchInput = ref(null)

// 监听折叠状态
watch(isCollapse, async (val) => {
  if (val) {
    // 折叠 -> logo+文字消失 -> 折叠完成后 logo 慢慢出现
    logoVisible.value = false
    await nextTick()
    setTimeout(() => {
      logoVisible.value = true
    }, 280) // 300ms 可根据 CSS 动画时间调整
  } else {
    // 展开 -> logo 先消失 -> 展开完成后 logo+文字出现
    logoVisible.value = false
    await nextTick()
    setTimeout(() => {
      logoVisible.value = true
    }, 0)
  }
})

// 计算菜单颜色
const logoBg = computed(() => theme.value === 'dark' ? '#004860' : '#ffffff')
const logoText = computed(() => theme.value === 'dark' ? '#ffffff' : '#303133')
const menuBg = computed(() => theme.value === 'dark' ? '#004860' : '#ffffff')
const menuText = computed(() => theme.value === 'dark' ? '#ffffff' : '#303133')

// 主题切换
const setTheme = (val) => {
  theme.value = val
  localStorage.setItem('theme', val)
  document.documentElement.setAttribute('data-theme', val)
}

onMounted(() => {
  document.documentElement.setAttribute('data-theme', theme.value)
})

// 退出登录
const handleCommand = (command) => {
  if (command === 'theme') themeDrawer.value = true
  if (command === 'logout') {
    ElMessageBox.confirm('确定退出登录？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
        .then(() => {
          localStorage.clear()
          router.push('/login')
        })
  }
}

// 搜索
const toggleSearch = () => {
  searchActive.value = !searchActive.value
  if (searchActive.value) {
    nextTick(() => searchInput.value?.focus())
  }
}
const closeSearch = () => {
  setTimeout(() => {
    if (!searchKeyword.value) searchActive.value = false
  }, 100)
}

const navigateTo = (path) => {
  router.push(path)
  searchActive.value = false
  searchKeyword.value = ''
}

const goToGithub = () => {
  window.open('https://github.com/Lyb0416', '_blank')
}

// 鼠标悬停展开
const handleMouseEnter = () => {
  if (timer.value) clearTimeout(timer.value)
  isCollapse.value = false
}
const handleMouseLeave = () => {
  timer.value = setTimeout(() => {
    isCollapse.value = true
  }, 300)
}
</script>

<style scoped>
/* 全局布局 */
.layout-container {
  height: 100vh;
  overflow: hidden;
}

/* 导航栏样式 */
.aside-menu {
  transition: width 0.3s, box-shadow 0.3s;
  overflow: hidden;
  border-right: none !important;
  position: relative;
  z-index: 10;
  box-shadow: 8px 0 20px rgba(0, 0, 0, 0.15);
}

/* Logo 区域 - 无背景色 + 淡入淡出动画 */
.logo-area {
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 18px;
  gap: 12px;
  overflow: hidden;
}


/* 淡入淡出 + 缩放效果 */
.fade-scale-enter-active, .fade-scale-leave-active {
  transition: opacity 0.1s ease, transform 0.1s ease;
}
.fade-scale-enter-from, .fade-scale-leave-to {
  opacity: 0;
  transform: scale(1);
}
.fade-scale-enter-to, .fade-scale-leave-from {
  opacity: 1;
  transform: scale(1);
}

/* logo文字基础样式 */
.logo-text {
  white-space: nowrap;
  font-weight: bold;
  font-size: 18px;
  margin-left: 8px;
  display: inline-block;
}

.nav-icon{
  height: 1rem;
  width: 1rem;
}


:deep(.el-menu-item.is-active .el-icon) {
  color: #409eff !important;
}

.aside-menu[style*="64px"] .logo-text {
  opacity: 0;
  transition: opacity 0.15s ease;
}

/* 顶部栏 */
.layout-header {
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.04);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-left: auto;
}

/* 搜索框 */
.search-box {
  position: relative;
  display: flex;
  align-items: center;
  width: 30px;
  transition: width 0.3s;
}

.search-box.active {
  width: 270px;
}

.search-icon {
  position: absolute;
  left: 0;
  font-size: 20px;
  cursor: pointer;
  transition: all 0.3s;
  z-index: 2;
}

.search-box.active .search-icon {
  color: #409eff;
}

.search-input {
  width: 200px;
  height: 38px;
  padding: 0 12px 0 40px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  outline: none;
}

/* 搜索结果面板 */
.search-result-panel {
  position: fixed;
  top: 100px;
  left: 50%;
  transform: translateX(-50%);
  width: 500px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  z-index: 9999;
  overflow: hidden;
}

.result-item {
  padding: 12px 20px;
  cursor: pointer;
  border-bottom: 1px solid #f0f0f0;
  transition: background 0.2s;
}

.result-item:last-child {
  border-bottom: none;
}

.result-item:hover {
  background: #f5f7fa;
}

/* GitHub图标 */
.header-icon {
  font-size: 20px;
  cursor: pointer;
  transition: all 0.3s;
  flex-shrink: 0;
}

.header-icon:hover {
  color: #409eff;
  transform: scale(1.1);
}

.github {
  font-size: 22px;
}

/* 通知铃铛 */
.notification-badge {
  cursor: pointer;
  flex-shrink: 0;
}

.bell {
  font-size: 22px;
}

.notification-panel {
  max-height: 500px;
  overflow-y: auto;
}

.notification-title {
  font-size: 16px;
  font-weight: bold;
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
}

.notification-item {
  display: flex;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid #f5f5f5;
  cursor: pointer;
  transition: background 0.2s;
}

.notification-item:hover {
  background: #f5f7fa;
}

.item-content {
  flex: 1;
}

.item-title {
  font-size: 14px;
  color: #303133;
  margin-bottom: 4px;
}

.item-time {
  font-size: 12px;
  color: #909399;
}

.notification-footer {
  padding: 12px 16px;
  text-align: center;
  border-top: 1px solid #f0f0f0;
}

.notification-footer a {
  color: #409eff;
  text-decoration: none;
  font-size: 14px;
}

.notification-footer a:hover {
  color: #66b1ff;
}

/* 用户信息 */
.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 8px;
  border-radius: 4px;
  flex-shrink: 0;
}

.user-avatar {
  border-radius: 8px !important;
  margin-right: 10px;
}

.username {
  margin: 0 8px;
  font-size: 14px;
}

.arrow {
  font-size: 12px;
  transition: transform 0.3s;
}

.header-tag {
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: left;
  padding: 0 0 0 12px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}


/* 主题抽屉 */
.drawer-content {
  padding: 24px;
}

.drawer-content h3 {
  margin-bottom: 24px;
  font-size: 18px;
  color: #303133;
}

.theme-options {
  display: flex;
  gap: 2rem;
  align-items: center;
  width: 10rem;
}

.theme-item {
  flex: 1;
  cursor: pointer;
  text-align: center;
  transition: all 0.3s;
}

.theme-item span {
  display: block;
  margin-top: 8px;
  font-size: 14px;
  color: #606266;
}

.theme-preview {
  width: 100%;
  height: 100%;
  border-radius: 8px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid transparent;
  transition: all 0.3s;
  overflow: hidden;
}

.theme-icon {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.theme-item.active .theme-preview {
  border-color: #409eff;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
}

.check-icon {
  position: absolute;
  bottom: 8px;
  right: 8px;
  font-size: 24px;
  color: #409eff;
  background: white;
  border-radius: 50%;
  padding: 2px;
}

/* 抽屉蒙层（降低灰度） */
.drawer-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.2);
  z-index: 999;
}

/* 主内容区 */
.main-container {
  flex: 1;
  overflow: hidden;
}

.layout-main {
  padding: 20px 20px 20px 30px;
  flex: 1;
  height: calc(100vh - 80px);
  overflow: hidden;
}

/* 菜单样式调整 */
.el-menu-vertical {
  border-right: none;
}
/* 修复激活菜单项的文字颜色 */
:deep(.el-menu-item.is-active) {
  color: #409eff !important;
}

</style>
