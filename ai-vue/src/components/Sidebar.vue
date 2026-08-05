<template>
  <el-menu
    :default-active="activeMenu"
    class="el-menu-vertical"
    router
    background-color="#304156"
    text-color="#bfcbd9"
    active-text-color="#ffd04b"
    @open="handleOpen"
    @close="handleClose"
  >
    <div class="brand">
      <div class="logo" aria-label="心理健康助手 Logo">
        <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- 头部轮廓 -->
          <path
            d="M24 6C14 6 8 13 8 22c0 6 3 10 7 13v5a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5c4-3 7-7 7-13 0-9-6-16-16-16Z"
            fill="#3a4a5f"
          />
          <!-- 大脑纹理 -->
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
          <!-- 心形 -->
          <path
            d="M24 36c-2-2-5-3-5-6 0-2 2-3 3-2 0-1 2-2 2-2s2 1 2 2c1-1 3 0 3 2 0 3-3 4-5 6Z"
            fill="#ff7a7a"
          />
        </svg>
      </div>
      <div class="info-card">
        <h1 class="brand-title">心理健康助手</h1>
        <p class="brand-subtitle">管理后台</p>
      </div>
    </div>
    <el-menu-item v-for="item in menuItems" :key="item.path" :index="'/back/' + item.path" :route="'/back/' + item.path">
      <el-icon><component :is="item.meta.icon" /></el-icon>
      <span>{{ item.meta.title }}</span>
    </el-menu-item>
  </el-menu>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

// 当前激活的菜单（用完整路径匹配当前路由）
const activeMenu = computed(() => route.path)

// 从路由配置中获取 /back 路由的子菜单
const menuItems = computed(() => {
  const backRoute = router.options.routes.find(r => r.path === '/back')
  return backRoute?.children || []
})

const handleOpen = () => {}
const handleClose = () => {}
</script>

<style lang="scss" scoped>
.el-menu-vertical {
  border-right: none;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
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

  svg {
    width: 32px;
    height: 32px;
  }
}

.info-card {
  display: flex;
  flex-direction: column;
  gap: 2px;
  overflow: hidden;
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
