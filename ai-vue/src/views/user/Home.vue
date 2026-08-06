<template>
    <div class="user-home">
        <div class="welcome-section">
            <div class="welcome-text">
                <h1>你好，{{ userStore.userInfo?.username || '用户' }} 👋</h1>
                <p>今天感觉怎么样？让我们一起关注你的心理健康吧。</p>
            </div>
            <div class="weather-card">
                <div class="mood-chart">
                    <div class="mood-item" v-for="(mood, index) in weeklyMoods" :key="index">
                        <div class="mood-emoji">{{ mood.emoji }}</div>
                        <div class="mood-day">{{ mood.day }}</div>
                    </div>
                </div>
            </div>
        </div>
        
        <el-row :gutter="20" class="quick-actions">
            <el-col :span="6">
                <div class="action-card ai-card" @click="goTo('/user/ai-assistant')">
                    <div class="action-icon ai-icon">
                        <el-icon :size="32"><ChatDotRound /></el-icon>
                    </div>
                    <div class="action-text">
                        <div class="action-title">AI 助手</div>
                        <div class="action-desc">24 小时智能陪伴</div>
                    </div>
                </div>
            </el-col>
            <el-col :span="6">
                <div class="action-card emotion-card" @click="goTo('/user/emotional')">
                    <div class="action-icon emotion-icon">
                        <el-icon :size="32"><MagicStick /></el-icon>
                    </div>
                    <div class="action-text">
                        <div class="action-title">情感日志</div>
                        <div class="action-desc">记录每日心情</div>
                    </div>
                </div>
            </el-col>
            <el-col :span="6">
                <div class="action-card knowledge-card" @click="goTo('/user/knowledge')">
                    <div class="action-icon knowledge-icon">
                        <el-icon :size="32"><Reading /></el-icon>
                    </div>
                    <div class="action-text">
                        <div class="action-title">知识库</div>
                        <div class="action-desc">心理健康文章</div>
                    </div>
                </div>
            </el-col>
            <el-col :span="6">
                <div class="action-card relax-card" @click="startRelax">
                    <div class="action-icon relax-icon">
                        <el-icon :size="32"><Sunny /></el-icon>
                    </div>
                    <div class="action-text">
                        <div class="action-title">放松训练</div>
                        <div class="action-desc">5 分钟冥想</div>
                    </div>
                </div>
            </el-col>
        </el-row>
        
        <el-row :gutter="20" class="content-section">
            <el-col :span="16">
                <div class="card latest-articles">
                    <div class="card-header">
                        <h3>推荐文章</h3>
                        <span class="more" @click="goTo('/user/knowledge')">查看更多 →</span>
                    </div>
                    <div class="article-list">
                        <div class="article-item" v-for="article in articles" :key="article.id">
                            <el-image 
                                :src="article.cover" 
                                fit="cover" 
                                class="article-cover"
                            />
                            <div class="article-info">
                                <div class="article-title">{{ article.title }}</div>
                                <div class="article-meta">
                                    <el-tag size="small" effect="plain">{{ article.categoryName }}</el-tag>
                                    <span class="views"><el-icon><View /></el-icon> {{ article.viewCount }}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </el-col>
            <el-col :span="8">
                <div class="card today-tips">
                    <div class="card-header">
                        <h3>每日贴士</h3>
                    </div>
                    <div class="tips-content">
                        <div class="tip-icon">💡</div>
                        <p>{{ dailyTip }}</p>
                    </div>
                </div>
                
                <div class="card stats-card">
                    <div class="card-header">
                        <h3>我的数据</h3>
                    </div>
                    <div class="stats-grid">
                        <div class="stat-item">
                            <div class="stat-value">12</div>
                            <div class="stat-label">日志天数</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-value">5</div>
                            <div class="stat-label">对话次数</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-value">3</div>
                            <div class="stat-label">阅读文章</div>
                        </div>
                    </div>
                </div>
            </el-col>
        </el-row>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ChatDotRound, MagicStick, Reading, Sunny, View } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { getArticleList } from '@/api/article'

const userStore = useUserStore()
const router = useRouter()

const articles = ref([])
const dailyTip = ref('')

const weeklyMoods = ref([
    { day: '一', emoji: '😊' },
    { day: '二', emoji: '😐' },
    { day: '三', emoji: '😊' },
    { day: '四', emoji: '😟' },
    { day: '五', emoji: '😊' },
    { day: '六', emoji: '😄' },
    { day: '日', emoji: '😊' }
])

const tips = [
    '深呼吸可以缓解紧张情绪，试着深吸 4 秒，屏息 4 秒，呼气 4 秒。',
    '每天写 3 件感恩的小事，可以有效提升幸福感。',
    '运动是天然的抗抑郁剂，每天 30 分钟有氧运动效果显著。',
    '充足的睡眠是心理健康的基础，尽量保持规律的作息。',
    '与朋友倾诉可以释放压力，不要把情绪都憋在心里。'
]

const fetchArticles = async () => {
    try {
        const { data } = await getArticleList({ page: 1, pageSize: 4 })
        articles.value = data?.data?.list || []
    } catch (e) {
        console.error(e)
        articles.value = []
    }
}

const goTo = (path) => {
    router.push(path)
}

const startRelax = () => {
    ElMessage.info('放松训练功能开发中...')
}

onMounted(() => {
    fetchArticles()
    dailyTip.value = tips[Math.floor(Math.random() * tips.length)]
})
</script>

<style scoped>
.user-home {
    padding: 20px;
    background: #f0f2f5;
    min-height: 100%;
}

.welcome-section {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 12px;
    padding: 30px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    color: #fff;
}

.welcome-text {
    h1 {
        font-size: 24px;
        margin: 0 0 8px 0;
    }
    
    p {
        font-size: 14px;
        opacity: 0.9;
        margin: 0;
    }
}

.weather-card {
    background: rgba(255, 255, 255, 0.2);
    border-radius: 12px;
    padding: 16px;
}

.mood-chart {
    display: flex;
    gap: 12px;
}

.mood-item {
    text-align: center;
    
    .mood-emoji {
        font-size: 24px;
    }
    
    .mood-day {
        font-size: 12px;
        margin-top: 4px;
        opacity: 0.8;
    }
}

.quick-actions {
    margin-bottom: 20px;
}

.action-card {
    background: #fff;
    border-radius: 12px;
    padding: 20px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 16px;
    transition: all 0.3s;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
    
    &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
    }
}

.action-icon {
    width: 56px;
    height: 56px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    
    &.ai-icon {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }
    
    &.emotion-icon {
        background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
    }
    
    &.knowledge-icon {
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
    }
    
    &.relax-icon {
        background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
    }
}

.action-text {
    .action-title {
        font-size: 16px;
        font-weight: 600;
        color: #303133;
        margin-bottom: 4px;
    }
    
    .action-desc {
        font-size: 12px;
        color: #909399;
    }
}

.content-section {
    .card {
        background: #fff;
        border-radius: 12px;
        padding: 20px;
        margin-bottom: 20px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
    }
    
    .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;
        
        h3 {
            font-size: 16px;
            margin: 0;
            color: #303133;
        }
        
        .more {
            font-size: 13px;
            color: #667eea;
            cursor: pointer;
            
            &:hover {
                text-decoration: underline;
            }
        }
    }
}

.article-list {
    .article-item {
        display: flex;
        gap: 16px;
        padding: 12px 0;
        border-bottom: 1px solid #f0f0f0;
        
        &:last-child {
            border-bottom: none;
        }
    }
}

.article-cover {
    width: 80px;
    height: 56px;
    border-radius: 8px;
    flex-shrink: 0;
}

.article-info {
    flex: 1;
    min-width: 0;
    
    .article-title {
        font-size: 14px;
        font-weight: 500;
        color: #303133;
        margin-bottom: 8px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
    
    .article-meta {
        display: flex;
        align-items: center;
        gap: 12px;
        font-size: 12px;
        color: #909399;
        
        .views {
            display: flex;
            align-items: center;
            gap: 4px;
        }
    }
}

.tips-content {
    text-align: center;
    padding: 16px 0;
    
    .tip-icon {
        font-size: 40px;
        margin-bottom: 12px;
    }
    
    p {
        font-size: 14px;
        color: #606266;
        line-height: 1.6;
    }
}

.stats-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
    text-align: center;
    
    .stat-item {
        .stat-value {
            font-size: 24px;
            font-weight: 600;
            color: #667eea;
            margin-bottom: 4px;
        }
        
        .stat-label {
            font-size: 12px;
            color: #909399;
        }
    }
}
</style>