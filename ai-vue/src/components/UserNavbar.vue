<template>
    <div class="user-navbar">
        <div class="navbar-left">
            <div class="collapse-btn" @click="handleCollapse">
                <el-icon :size="20"><Fold :class="{ 'rotate-180': !isCollapsed }" /></el-icon>
            </div>
            <span class="page-title">{{ currentPageTitle }}</span>
        </div>
        
        <div class="navbar-right">
            <el-badge :value="unreadCount" :hidden="unreadCount === 0" class="notification-badge">
                <el-button circle :icon="Bell" @click="handleNotification" />
            </el-badge>
            
            <el-dropdown trigger="click" @command="handleCommand">
                <div class="user-info">
                    <el-avatar :size="36" :style="{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }">
                        <el-icon :size="18"><UserFilled /></el-icon>
                    </el-avatar>
                    <span class="username">{{ userStore.userInfo?.username || '用户' }}</span>
                    <el-icon class="arrow" :size="12"><ArrowDown /></el-icon>
                </div>
                <template #dropdown>
                    <el-dropdown-menu>
                        <el-dropdown-item command="profile">
                            <el-icon><User /></el-icon>个人中心
                        </el-dropdown-item>
                        <el-dropdown-item command="settings">
                            <el-icon><Setting /></el-icon>账户设置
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
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
    Fold, Bell, UserFilled, ArrowDown, User, Setting, SwitchButton 
} from '@element-plus/icons-vue'
import { useAdminStore } from '@/stores/admin'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const router = useRouter()
const adminStore = useAdminStore()
const userStore = useUserStore()

const isCollapsed = computed(() => adminStore.isCollapsed)
const unreadCount = computed(() => 3)

const currentPageTitle = computed(() => {
    return route.meta?.title || '心理健康助手'
})

const handleCollapse = () => {
    adminStore.toggleCollapsed()
}

const handleNotification = () => {
    ElMessage.info('暂无新消息')
}

const handleCommand = async (command) => {
    switch (command) {
        case 'profile':
            router.push('/user/profile')
            break
        case 'settings':
            ElMessage.info('账户设置')
            break
        case 'logout':
            try {
                await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
                    confirmButtonText: '确定',
                    cancelButtonText: '取消',
                    type: 'warning'
                })
                // 调用登出接口并清除本地 token / 用户信息
                await userStore.logoutAction()
                ElMessage.success('已退出登录')
                router.push('/auth/login')
            } catch {
                // 用户取消确认，无需处理
            }
            break
    }
}
</script>

<style scoped>
.user-navbar {
    width: 100%;
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 20px;
}

.navbar-left {
    display: flex;
    align-items: center;
    gap: 16px;
}

.collapse-btn {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f5f7fa;
    border: 1px solid #e4e7ed;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.28s;
    
    &:hover {
        background: #e8ebf0;
    }
    
    &:active {
        background: #dcdfe6;
    }
}

.rotate-180 {
    transition: transform 0.3s;
}

.page-title {
    font-size: 16px;
    font-weight: 500;
    color: #303133;
}

.navbar-right {
    display: flex;
    align-items: center;
    gap: 20px;
}

.notification-badge :deep(.el-button) {
    background: #f5f7fa;
    border: 1px solid #e4e7ed;
    color: #606266;
    
    &:hover {
        background: #e8ebf0;
    }
}

.user-info {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 12px;
    border-radius: 20px;
    cursor: pointer;
    transition: background 0.28s;
    
    &:hover {
        background: #f5f7fa;
    }
    
    .username {
        font-size: 14px;
        color: #303133;
    }
    
    .arrow {
        color: #909399;
    }
}
</style>