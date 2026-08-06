<template>
    <div class="user-sidebar">
        <div class="logo">
            <svg v-if="isCollapsed" width="32" height="32" viewBox="0 0 64 64">
                <defs>
                    <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
                        <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
                    </linearGradient>
                </defs>
                <circle cx="32" cy="32" r="28" fill="url(#logoGrad)" />
                <path d="M20 26 Q28 18 36 26 L36 36 Q28 44 20 36 Z" fill="#fff" opacity="0.9" />
                <path d="M28 34 Q36 28 44 34 Q36 40 28 34" stroke="#667eea" stroke-width="2" fill="none" />
                <circle cx="40" cy="24" r="5" fill="#ff7a7a" />
            </svg>
            <div v-else class="logo-full">
                <svg width="40" height="40" viewBox="0 0 64 64">
                    <defs>
                        <linearGradient id="logoGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" style="stop-color:#ffffff;stop-opacity:0.3" />
                            <stop offset="100%" style="stop-color:#ffffff;stop-opacity:0.1" />
                        </linearGradient>
                    </defs>
                    <circle cx="32" cy="32" r="28" fill="url(#logoGrad2)" />
                    <path d="M20 26 Q28 18 36 26 L36 36 Q28 44 20 36 Z" fill="#fff" />
                    <path d="M28 34 Q36 28 44 34 Q36 40 28 34" stroke="#764ba2" stroke-width="2" fill="none" />
                    <circle cx="40" cy="24" r="5" fill="#ff7a7a" />
                </svg>
                <div class="logo-text">
                    <div class="title">心理健康助手</div>
                    <div class="subtitle">AI 智能陪伴</div>
                </div>
            </div>
        </div>
        
        <el-menu
            :default-active="activeMenu"
            :collapse="isCollapsed"
            :collapse-transition="false"
            router
            class="user-menu"
            background-color="transparent"
            text-color="rgba(255, 255, 255, 0.8)"
            active-text-color="#ffffff"
        >
            <el-menu-item index="/user/home">
                <el-icon :size="20"><HomeFilled /></el-icon>
                <template #title>首页</template>
            </el-menu-item>
            
            <el-menu-item index="/user/ai-assistant" class="ai-assistant-item">
                <el-icon :size="20"><ChatDotRound /></el-icon>
                <template #title>
                    <span class="menu-title">AI 助手</span>
                    <el-tag v-if="!isCollapsed" type="danger" size="small" effect="dark" class="new-tag">NEW</el-tag>
                </template>
            </el-menu-item>
            
            <el-menu-item index="/user/knowledge">
                <el-icon :size="20"><Reading /></el-icon>
                <template #title>知识库</template>
            </el-menu-item>
            
            <el-menu-item index="/user/emotional">
                <el-icon :size="20"><MagicStick /></el-icon>
                <template #title>情感日志</template>
            </el-menu-item>
            
            <el-menu-item index="/user/profile">
                <el-icon :size="20"><User /></el-icon>
                <template #title>个人中心</template>
            </el-menu-item>
        </el-menu>
    </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAdminStore } from '@/stores/admin'
import { HomeFilled, ChatDotRound, Reading, MagicStick, User } from '@element-plus/icons-vue'

const route = useRoute()
const adminStore = useAdminStore()
const isCollapsed = computed(() => adminStore.isCollapsed)
const activeMenu = computed(() => route.path)
</script>

<style scoped>
.user-sidebar {
    height: 100%;
    display: flex;
    flex-direction: column;
}

.logo {
    padding: 20px 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 70px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.logo-full {
    display: flex;
    align-items: center;
    gap: 12px;
}

.logo-text {
    color: #fff;
    
    .title {
        font-size: 16px;
        font-weight: 600;
        line-height: 1.2;
    }
    
    .subtitle {
        font-size: 12px;
        opacity: 0.7;
        margin-top: 2px;
    }
}

.user-menu {
    flex: 1;
    border-right: none;
    padding: 10px 8px;
    
    :deep(.el-menu-item) {
        height: 48px;
        line-height: 48px;
        margin: 4px 0;
        border-radius: 8px;
        transition: all 0.3s;
        
        &:hover {
            background-color: rgba(255, 255, 255, 0.1) !important;
        }
        
        &.is-active {
            background-color: rgba(255, 255, 255, 0.2) !important;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }
    }
    
    :deep(.el-menu--collapse .el-menu-item) {
        height: 48px;
        line-height: 48px;
        text-align: center;
    }
}

.ai-assistant-item {
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.05) 100%);
    border: 1px solid rgba(255, 255, 255, 0.2);
    margin-bottom: 8px !important;
    
    &:hover {
        background: linear-gradient(135deg, rgba(255, 255, 255, 0.25) 0%, rgba(255, 255, 255, 0.1) 100%) !important;
    }
    
    &.is-active {
        background: linear-gradient(135deg, rgba(255, 255, 255, 0.35) 0%, rgba(255, 255, 255, 0.15) 100%) !important;
    }
}

.menu-title {
    font-weight: 500;
}

.new-tag {
    margin-left: 8px;
    animation: pulse 2s infinite;
}

@keyframes pulse {
    0%, 100% {
        opacity: 1;
    }
    50% {
        opacity: 0.6;
    }
}
</style>