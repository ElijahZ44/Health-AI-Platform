<template>
  <el-menu
    :default-active="activeMenu"
    :collapse="isCollapsed"
    :collapse-transition="false"
    class="el-menu-vertical"
    router
    background-color="#304156"
    text-color="#bfcbd9"
    active-text-color="#ffd04b"
    @open="handleOpen"
    @close="handleClose"
  >
    <div class="brand" :class="{ 'brand-collapsed': isCollapsed }">
      <div class="logo" aria-label="心理健康助手 Logo">
        <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M24 6C14 6 8 13 8 22c0 6 3 10 7 13v5a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5c4-3 7-7 7-13 0-9-6-16-16-16Z"
            fill="#3a4a5f"
          />
          <path
            d="M16 22c2-3 5-3 8-1s6 2 8-1"
            stroke="#ffd04b"
            stroke-width="2"
            stroke-linecap="round"
            fill="none"
          />
          <path
            d="M15 28c2-2 5-2 9 0s6 1 9-1"
            stroke="#ffd04b"
            stroke-width="2"
            stroke-linecap="round"
            fill="none"
          />
          <path
            d="M24 36c-2-2-5-3-5-6 0-2 2-3 3-2 0-1 2-2 2-2s2 1 2 2c1-1 3 0 3 2 0 3-3 4-5 6Z"
            fill="#ff7a7a"
          />
        </svg>
      </div>
      <div class="info-card" v-show="!isCollapsed">
        <h1 class="brand-title">心理健康助手</h1>
        <p class="brand-subtitle">管理后台</p>
      </div>
    </div>
    <el-menu-item v-for="item in menuItems" :key="item.path" :index="'/back/' + item.path" :route="'/back/' + item.path">
      <el-tooltip
        :content="item.meta.title"
        placement="right"
        :show-after="200"
        effect="dark"
      >
        <el-icon :size="20">
          <component :is="item.meta.icon" />
        </el-icon>
      </el-tooltip>
      <template #title>{{ item.meta.title }}</template>
    </el-menu-item>
  </el-menu>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAdminStore } from '@/stores/admin'

const route = useRoute()
const router = useRouter()
const adminStore = useAdminStore()

// 当前激活的菜单（用完整路径匹配当前路由）
const activeMenu = computed(() => route.path)

// 从路由配置中获取 /back 路由的子菜单
const menuItems = computed(() => {
  const backRoute = router.options.routes.find(r => r.path === '/back')
  return backRoute?.children || []
})

const handleOpen = () => {}
const handleClose = () => {}

const isCollapsed = computed(() => adminStore.isCollapsed)
</script>

<style lang="scss" scoped>
.el-menu-vertical {
  border-right: none;
}

/* 菜单项图标通用样式 */
:deep(.el-menu-item .el-icon) {
  font-size: 20px;
  color: #dcdfe6;
  transition: color 0.28s;
}

/* 折叠态下图标样式 */
:deep(.el-menu--collapse .el-menu-item) {
  height: 56px;
  line-height: 56px;
  text-align: center;
}

:deep(.el-menu--collapse .el-menu-item .el-icon) {
  margin: 0;
  font-size: 22px;
}

/* 选中状态下图标变金色 */
:deep(.el-menu-item.is-active .el-icon) {
  color: #ffd04b;
}

/* 鼠标悬停时图标变白色 */
:deep(.el-menu-item:hover .el-icon) {
  color: #fff;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  transition: all 0.28s;
}

.brand-collapsed {
  padding: 16px 0;
  justify-content: center;
}

.logo {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background: linear-gradient(135deg, #ffd04b 0%, #ff7a7a 100%);
  box-shadow: 0 2px 8px rgba(255, 122, 122, 0.25);
  transition: all 0.28s;

  svg {
    width: 32px;
    height: 32px;
  }
}

.brand-collapsed .logo {
  margin: 0 auto;
}

.info-card {
  display: flex;
  flex-direction: column;
  gap: 2px;
  overflow: hidden;
  transition: opacity 0.28s;
}

.brand-title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: #fff;
  line-height: 1.2;
  white-space: nowrap;
}

.brand-subtitle {
  margin: 0;
  font-size: 12px;
  color: #8a94a6;
  line-height: 1.2;
  white-space: nowrap;
}
</style>
