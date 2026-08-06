<template>
    <div class="user-knowledge">
        <div class="page-header">
            <h2>心理健康知识库</h2>
            <p>在这里你可以找到各种心理健康相关的文章和知识</p>
        </div>
        
        <div class="knowledge-content">
            <el-tabs v-model="activeTab" class="knowledge-tabs">
                <el-tab-pane 
                    v-for="cat in categories" 
                    :key="cat.id" 
                    :name="cat.id"
                    :label="cat.name"
                >
                    <div class="article-grid">
                        <div 
                            class="article-card" 
                            v-for="article in filteredArticles" 
                            :key="article.id"
                            @click="handleView(article)"
                        >
                            <el-image 
                                :src="article.cover" 
                                fit="cover" 
                                class="article-cover"
                            />
                            <div class="article-content">
                                <h3 class="article-title">{{ article.title }}</h3>
                                <p class="article-summary">{{ article.summary }}</p>
                                <div class="article-footer">
                                    <el-tag size="small" effect="plain">{{ article.categoryName }}</el-tag>
                                    <span class="views">
                                        <el-icon><View /></el-icon> {{ article.viewCount }}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <el-empty v-if="filteredArticles.length === 0" description="暂无文章" />
                </el-tab-pane>
            </el-tabs>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessageBox } from 'element-plus'
import { View } from '@element-plus/icons-vue'
import { getArticleList, getCategoryList } from '@/api/article'

const activeTab = ref(1)
const articles = ref([])
const categories = ref([])

const filteredArticles = computed(() => {
    // 防御：确保 articles.value 始终是数组，避免 undefined.filter() 崩溃
    const list = articles.value || []
    if (!activeTab.value) return list
    return list.filter(a => a.categoryId === activeTab.value)
})

const fetchArticles = async () => {
    try {
        const { data } = await getArticleList({ page: 1, pageSize: 50 })
        // Mock 返回 { data: { code, msg, data: { list } } }，业务数据在 data.data 中
        articles.value = data?.data?.list || []
    } catch (e) {
        console.error(e)
        articles.value = []
    }
}

const fetchCategories = async () => {
    try {
        const { data } = await getCategoryList()
        categories.value = data?.data || []
    } catch (e) {
        console.error(e)
        categories.value = []
    }
}

const handleView = (article) => {
    ElMessageBox.alert(
        `<div style="max-height: 400px; overflow-y: auto;"><h3 style="margin:0 0 12px 0;">${article.title}</h3><p style="color:#909399;font-size:12px;margin-bottom:16px;">作者：${article.author} | 浏览量：${article.viewCount} | ${article.createTime}</p><p>${article.summary || '暂无摘要'}</p><p style="margin-top:16px;color:#606266;">点击查看完整文章内容（功能开发中...）</p></div>`,
        article.title,
        { dangerouslyUseHTMLString: true, width: '500px' }
    )
}

onMounted(() => {
    fetchArticles()
    fetchCategories()
})
</script>

<style scoped>
.user-knowledge {
    padding: 20px;
}

.page-header {
    background: #fff;
    border-radius: 12px;
    padding: 24px;
    margin-bottom: 20px;
    
    h2 {
        margin: 0 0 8px 0;
        color: #303133;
    }
    
    p {
        margin: 0;
        color: #909399;
        font-size: 14px;
    }
}

.knowledge-content {
    background: #fff;
    border-radius: 12px;
    padding: 20px;
    min-height: 500px;
}

.article-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
}

.article-card {
    background: #fafafa;
    border-radius: 12px;
    overflow: hidden;
    cursor: pointer;
    transition: all 0.3s;
    
    &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
        
        .article-cover {
            transform: scale(1.05);
        }
    }
}

.article-cover {
    width: 100%;
    height: 160px;
    transition: transform 0.3s;
}

.article-content {
    padding: 16px;
}

.article-title {
    font-size: 16px;
    margin: 0 0 8px 0;
    color: #303133;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
}

.article-summary {
    font-size: 13px;
    color: #606266;
    line-height: 1.6;
    margin: 0 0 12px 0;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
}

.article-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 12px;
    color: #909399;
    
    .views {
        display: flex;
        align-items: center;
        gap: 4px;
    }
}
</style>