<template>
  <el-container class="backend-layout">
    <el-aside width="220px">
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
import Sidebar from './Sidebar.vue'
import Navbar from './Navbar.vue'



</script>

<style lang="scss" scoped>
.backend-layout {
  height: 100vh;
}

.el-aside {
  background-color: #304156;
  color: #fff;
}

.el-header {
  background-color: #fff;
  border-bottom: 1px solid #e6e6e6;
}

.el-main {
  background-color: #f5f7fa;
}
</style>