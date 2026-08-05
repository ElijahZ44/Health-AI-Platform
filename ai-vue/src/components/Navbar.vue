<template>
  <div class="navbar">
    <div class="navbar-left flex-box">
      <el-button text @click="toggleSidebar">
        <el-icon size="20"><Expand /></el-icon>
      </el-button>
      <p class="page-title">导航栏</p>
    </div>

    <div class="navbar-right">
      <el-dropdown @command="handleCommand">
        <div class="user-info flex-box">
          <el-avatar :size="32" class="user-avatar">
            <el-icon><UserFilled /></el-icon>
          </el-avatar>
          <span class="user-name">管理员</span>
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
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'

const router = useRouter()

// 切换侧边栏（占位实现，后续可接入 store 控制 Sidebar 折叠状态）
const toggleSidebar = () => {
  // TODO: 接入 Pinia 控制 collapse
}

// 处理下拉菜单点击
const handleCommand = (command) => {
  switch (command) {
    case 'profile':
      ElMessage.info('个人中心')
      // router.push('/back/profile')
      break
    case 'settings':
      ElMessage.info('设置')
      // router.push('/back/settings')
      break
    case 'logout':
      handleLogout()
      break
  }
}

// 退出登录
const handleLogout = () => {
  ElMessageBox.confirm('确定要退出登录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })
    .then(() => {
      // 清除登录状态（如 token、用户信息）
      localStorage.removeItem('token')
      ElMessage.success('已退出登录')
      // 跳转到登录页
      router.push('/')
    })
    .catch(() => {})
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
  gap: 4px;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 0 8px;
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
