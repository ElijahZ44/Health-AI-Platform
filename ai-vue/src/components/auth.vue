<template>
    <div class="auth-layout">
        <div class="left-section">
            <div class="brand-content">
                <div class="logo-wrapper">
                    <svg class="logo-icon" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <linearGradient id="heartGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" style="stop-color:#ff7a7a;stop-opacity:1" />
                                <stop offset="100%" style="stop-color:#ffd04b;stop-opacity:1" />
                            </linearGradient>
                        </defs>
                        <!-- 外圆背景 -->
                        <circle cx="32" cy="32" r="30" fill="rgba(255,255,255,0.2)" />
                        <!-- 头部轮廓 -->
                        <path d="M20 28c0-6.6 5.4-12 12-12s12 5.4 12 12c0 4-2 7.5-5 9.7V44c0 1.1-.9 2-2 2h-10c-1.1 0-2-.9-2-2v-6.3c-3-2.2-5-5.7-5-9.7z" fill="#fff" opacity="0.9"/>
                        <!-- 心形 -->
                        <path d="M32 38l-3.5-3.5C26.5 30.5 28.5 27 32 29.5c3.5-2.5 5.5 1 3.5 5L32 38z" fill="url(#heartGradient)"/>
                        <!-- 大脑波浪线 -->
                        <path d="M24 24c2-2 4-2 6 0s4 2 6 0 4-2 4-2" stroke="#ffd04b" stroke-width="1.5" fill="none" stroke-linecap="round"/>
                    </svg>
                </div>
                <h2 class="title">心理健康助手</h2>
                <p class="subtitle">AI驱动的心理健康管理平台</p>
                <div class="features">
                    <div class="feature-item">
                        <el-icon :size="20"><Reading /></el-icon>
                        <span>知识库文章</span>
                    </div>
                    <div class="feature-item">
                        <el-icon :size="20"><ChatDotRound /></el-icon>
                        <span>智能咨询</span>
                    </div>
                    <div class="feature-item">
                        <el-icon :size="20"><DataAnalysis /></el-icon>
                        <span>情绪分析</span>
                    </div>
                </div>
            </div>
        </div>
        <div class="right-section">
            <div class="form-container">
                <router-view></router-view>
            </div>
        </div>
    </div>
</template>

<script setup>
import { Reading, ChatDotRound, DataAnalysis } from '@element-plus/icons-vue'
</script>

<style scoped>
.auth-layout {
    display: flex;
    min-height: 100vh;
    background: #f5f7fa;
}

.left-section {
    flex: 1;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    overflow: hidden;
}

.left-section::before {
    content: '';
    position: absolute;
    width: 400px;
    height: 400px;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 50%;
    top: -100px;
    left: -100px;
}

.left-section::after {
    content: '';
    position: absolute;
    width: 300px;
    height: 300px;
    background: rgba(255, 255, 255, 0.08);
    border-radius: 50%;
    bottom: -80px;
    right: -80px;
}

.brand-content {
    position: relative;
    z-index: 1;
    text-align: center;
    color: #fff;
    padding: 40px;
}

.logo-wrapper {
    width: 120px;
    height: 120px;
    margin: 0 auto 24px;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    backdrop-filter: blur(10px);
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.logo-icon {
    width: 80px;
    height: 80px;
}

.title {
    font-size: 36px;
    font-weight: 600;
    margin: 0 0 12px;
    color: #fff;
    letter-spacing: 2px;
}

.subtitle {
    font-size: 16px;
    color: rgba(255, 255, 255, 0.8);
    margin: 0 0 40px;
}

.features {
    display: flex;
    flex-direction: column;
    gap: 16px;
    align-items: center;
}

.feature-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 24px;
    background: rgba(255, 255, 255, 0.15);
    border-radius: 24px;
    backdrop-filter: blur(5px);
    font-size: 14px;
    color: #fff;
}

.right-section {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 40px;
}

.form-container {
    width: 100%;
    max-width: 400px;
}

@media (max-width: 768px) {
    .auth-layout {
        flex-direction: column;
    }
    
    .left-section {
        padding: 40px 20px;
    }
    
    .right-section {
        padding: 20px;
    }
}
</style>