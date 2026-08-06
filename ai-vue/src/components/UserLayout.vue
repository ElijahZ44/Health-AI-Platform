<template>
    <el-container class="user-layout">
        <el-aside :width="sidebarWidth" class="user-aside">
            <UserSidebar />
        </el-aside>
        <el-container>
            <el-header class="user-header">
                <UserNavbar />
            </el-header>
            <el-main class="user-main">
                <router-view v-slot="{ Component, route }">
                    <component :is="Component" :key="route.path" />
                </router-view>
            </el-main>
        </el-container>
    </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useAdminStore } from '@/stores/admin'
import UserSidebar from './UserSidebar.vue'
import UserNavbar from './UserNavbar.vue'

const adminStore = useAdminStore()
const sidebarWidth = computed(() => adminStore.isCollapsed ? '64px' : '220px')
</script>

<style scoped>
.user-layout {
    height: 100vh;
}

.user-aside {
    background: linear-gradient(180deg, #667eea 0%, #764ba2 100%);
    transition: width 0.28s;
    overflow: hidden;
}

.user-header {
    background: #fff;
    box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
    padding: 0;
    height: 60px;
    display: flex;
    align-items: center;
}

.user-main {
    background: #f0f2f5;
    padding: 0;
    overflow-y: auto;
}
</style>