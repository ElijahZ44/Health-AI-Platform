<template>
  <div class="navbar">
    <div class="navbar-left flex-box">
      <div class="collapse-btn" @click="handleCollapse">
        <svg class="collapse-icon" :class="{ 'is-collapsed': isCollapsed }" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- 左侧侧边栏竖条 -->
          <rect x="3" y="4" width="3" height="16" rx="1" fill="currentColor"/>
          <!-- 右侧内容区域 -->
          <rect x="8" y="4" width="13" height="16" rx="1" fill="currentColor" opacity="0.4"/>
          <!-- 折叠箭头 -->
          <path d="M14 12L11 9.5V14.5L14 12Z" fill="#fff"/>
        </svg>
      </div>
      <p class="page-title">导航栏</p>
    </div>

    <div class="navbar-right">
      <el-dropdown @command="handleCommand">
        <div class="user-info flex-box">
          <el-avatar :size="32" class="user-avatar">
            <el-icon><UserFilled /></el-icon>
          </el-avatar>
          <span class="user-name">{{ userInfo?.username || '管理员' }}</span>
          <el-icon class="arrow"><ArrowDown /></el-icon>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="profile">
              <el-icon><User /></el-icon>个人中心
            </el-dropdown-item>
            <el-dropdown-item command="settings">
              <el-icon><Setting /></el-icon>设置
            </el-dropdown-item>
            <el-dropdown-item divided command="logout">
              <el-icon><SwitchButton /></el-icon>退出登录
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import { useAdminStore } from '@/stores/admin'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const adminStore = useAdminStore()
const userStore = useUserStore()

const isCollapsed = computed(() => adminStore.isCollapsed)
const userInfo = computed(() => userStore.userInfo)

// 处理下拉菜单点击
const handleCommand = (command) => {
  switch (command) {
    case 'profile':
      router.push('/back/profile')
      break
    case 'settings':
      ElMessage.info('设置')
      break
    case 'logout':
      handleLogout()
      break
  }
}

const handleCollapse = () => {
  adminStore.toggleCollapsed()
}

// 退出登录
const handleLogout = async () => {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    // 调用登出接口
    await userStore.logoutAction()
    
    ElMessage.success('已退出登录')
    router.push('/auth/login')
  } catch {
    // 用户取消或登出失败
  }
}
</script>

<style lang="scss" scoped>
.navbar {
  height: 64px;
  align-items: center;
  display: flex;
  padding: 0 20px;
  justify-content: space-between;
  font-size: 16px;
  background-color: #fff;
}

.flex-box {
  display: flex;
  align-items: center;
}

.navbar-left {
  gap: 12px;
}

/* 折叠按钮样式 */
.collapse-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  cursor: pointer;
  color: #606266;
  transition: all 0.28s;
  background-color: #f5f7fa;
  border: 1px solid #e4e7ed;

  &:hover {
    color: #303133;
    background-color: #e6e8eb;
    border-color: #c0c4cc;
  }

  &:active {
    background-color: #dcdfe6;
  }
}

.collapse-icon {
  width: 20px;
  height: 20px;
  transition: transform 0.3s ease;

  &.is-collapsed {
    transform: rotate(180deg);
  }
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.user-info {
  cursor: pointer;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 6px;
  transition: background-color 0.2s;

  &:hover {
    background-color: #f5f7fa;
  }
}

.user-avatar {
  background-color: #ffd04b;
  color: #304156;
}

.user-name {
  font-size: 14px;
  color: #303133;
}

.arrow {
  color: #909399;
  font-size: 12px;
}
</style>
