<template>
  <div>
    <el-header class="header fixed-header">
        <el-row class="container" justify="space-between">
          <div class="logo-container">
            <span class="logo-flow">Flow</span>
            <span class="logo-system">Work 企业工作流审批系统</span>
          </div>
          <div class="logo-container">
            <el-menu mode="horizontal" :ellipsis="false" class="nav-menu">
              <el-menu-item index="1">首页</el-menu-item>
              <el-sub-menu index="2">
                <template #title>流程管理</template>
                <el-menu-item index="2-1">流程设计</el-menu-item>
                <el-menu-item index="2-2">流程部署</el-menu-item>
                <el-menu-item index="2-3">流程监控</el-menu-item>
                <el-menu-item index="2-4">实例管理</el-menu-item>
              </el-sub-menu>
              <el-menu-item index="3">表单设计</el-menu-item>
              <el-sub-menu index="4">
                <template #title>业务应用</template>
                <el-menu-item index="4-1">请假申请</el-menu-item>
                <el-menu-item index="4-2">报销审批</el-menu-item>
                <el-menu-item index="4-3">采购审批</el-menu-item>
                <el-menu-item index="4-4">合同审批</el-menu-item>
              </el-sub-menu>
              <el-menu-item index="5">系统帮助</el-menu-item>
            </el-menu>
          </div>
          <div class="user-info" @click="handleUserClick">
            <el-dropdown
                v-if="isLoggedIn"
                trigger="click"
                @visible-change="handleDropdownVisible"
            >
            <span class="user-avatar-wrapper">
              <el-avatar :size="36" :src="userInfo.avatar || defaultAvatar" />
              <span class="user-name">{{ userInfo.name }}</span>
              <el-icon class="el-icon--right"><arrow-down /></el-icon>
            </span>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item>
                      <div class="user-card">
                        <el-avatar :size="56" :src="userInfo.avatar || defaultAvatar" />
                        <div class="user-card-info">
                          <div class="name">{{ userInfo.name }}</div>
                          <div class="dept" v-if="userInfo.department">{{ userInfo.department }}</div>
                        </div>
                      </div>
                    </el-dropdown-item>
                    <el-dropdown-item divided @click="logout">
                      <el-icon><SwitchButton /></el-icon>
                      <span>退出登录</span>
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>

              <!-- 未登录：直接显示可点击区域，点击即跳转登录 -->
              <div v-else class="user-avatar-wrapper login-trigger">
                <el-avatar :size="36" :src="defaultAvatar" />
                <span class="user-name">未登录</span>
              </div>
          </div>
        </el-row>
    </el-header>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { ArrowDown, SwitchButton } from '@element-plus/icons-vue'

const router = useRouter()
const defaultAvatar = 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'

const userInfo = ref({
  avatar: '',
  name: '',
  department: ''
})

const isLoggedIn = computed(() => {
  return !!localStorage.getItem('token')
})

// 直接点击整个区域的处理函数
const handleUserClick = (e) => {
  // 如果点击的是未登录状态下的区域（v-else 那块）
  if (!isLoggedIn.value) {
    // 阻止事件冒泡，避免触发可能的其他点击
    e.stopPropagation()
    router.push('/login')
  }
  // 已登录时由 el-dropdown 自己处理点击
}

// 下拉菜单显示时加载用户信息（仅已登录需要）
const handleDropdownVisible = (visible) => {
  if (visible && isLoggedIn.value) {
    loadUserInfo()
  }
}

const loadUserInfo = () => {
  const saved = localStorage.getItem('userInfo')
  if (saved) {
    userInfo.value = JSON.parse(saved)
  }
}

const logout = () => {
  ElMessageBox.confirm('确定要退出登录吗？', '提示', { type: 'warning' })
      .then(() => {
        localStorage.removeItem('token')
        localStorage.removeItem('userInfo')
        router.push('/login')
      })
      .catch(() => {})
}

onMounted(() => {
  if (isLoggedIn.value) {
    loadUserInfo()
  }
})
</script>

<style scoped>

.header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  background-color: rgba(255, 255, 255, 0.95);
  border-bottom: 1px solid #e1e8ed;
}
/*
      固定导航栏样式
*/
.fixed-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  width: 100%;
  height: 7.5%;
}
.container {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  height: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/*
      Flow work-----logo
 */
.logo-container {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.logo-flow {
  font-size: 2.5vh;
  font-weight: bold;
  background: linear-gradient(135deg, #667eea, #764ba2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.logo-system {
  font-size: 1.8vh;
  color: #333;
}
/*
      ---菜单---
 */
.nav-menu {
  background-color: transparent;
  border-bottom: none !important;
}

.nav-menu :deep(.el-menu-item),
.nav-menu :deep(.el-sub-menu__title) {
  color: #666 !important;
  font-size: 16px;
}

.nav-menu :deep(.el-menu-item:hover),
.nav-menu :deep(.el-sub-menu__title:hover) {
  background-color: rgba(102, 126, 234, 0.1) !important;
  color: #667eea !important;
}

.nav-menu :deep(.el-menu-item.is-active),
.nav-menu :deep(.el-sub-menu.is-active .el-sub-menu__title) {
  border-bottom: 2px solid #667eea !important;
  background-color: transparent !important;
  color: #667eea !important;
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.user-avatar-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 16px;
  height: 100%;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.user-avatar-wrapper:hover {
  background-color: rgba(102, 126, 234, 0.1);
}

.user-name {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

/* 用户卡片 */
.user-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
}

.user-card-info .name {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.user-card-info .dept {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.login-trigger {
  cursor: pointer;
  transition: background-color 0.2s;
}

.login-trigger:hover {
  background-color: rgba(102, 126, 234, 0.1);
}
</style>
