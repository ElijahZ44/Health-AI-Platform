<template>
  <el-container class="backend-layout">
    <el-aside :width="asideWidth" class="aside-container">
      <Sidebar></Sidebar>
    </el-aside>
    <el-container>
      <el-header>
        <Navbar></Navbar>
      </el-header>
      <el-main>
        <router-view class="content-container"></router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import Sidebar from './Sidebar.vue'
import Navbar from './Navbar.vue'
import { useAdminStore } from '@/stores/admin'

const adminStore = useAdminStore()

// 根据折叠状态计算侧边栏宽度
const asideWidth = computed(() => adminStore.isCollapsed ? '64px' : '220px')
</script>

<style lang="scss" scoped>
.backend-layout {
    height: 100vh;
}

.aside-container {
    height: 100%;
    background-color: #304156;
    color: #fff;
    transition: width 0.28s;
    overflow: hidden;
}

.el-header {
    background-color: #fff;
    border-bottom: 1px solid #e6e6e6;
}

.el-main {
    background-color: #f5f7fa;
}

.content-container {
    padding: 20px;
    background-color: #fff;
    min-height: calc(100% - 74px);
}
</style>
