<template>
    <div>
        <PageHead title="情感日志">
            <template #buttons>
                <el-button :icon="Refresh" @click="refreshAll">刷新</el-button>
            </template>
        </PageHead>

        <div class="emotional-container">
            <!-- 顶部统计卡片 -->
            <div class="stat-cards" v-loading="statsLoading">
                <div
                    v-for="card in statCards"
                    :key="card.key"
                    class="stat-card"
                    :class="`stat-card--${card.theme}`"
                >
                    <div class="stat-card__icon">
                        <el-icon :size="26">
                            <component :is="card.icon" />
                        </el-icon>
                    </div>
                    <div class="stat-card__body">
                        <div class="stat-card__label">{{ card.data.label }}</div>
                        <div class="stat-card__value">{{ card.data.value }}</div>
                    </div>
                </div>
            </div>

            <!-- 搜索区域 -->
            <TableSearch :formItem="formItem" @search="handleSearch" />

            <!-- 日志列表表格 -->
            <el-table
                v-loading="loading"
                :data="tableData"
                style="width: 100%"
                stripe
                class="emotional-table"
            >
                <el-table-column type="index" label="序号" width="60" align="center" />
                <el-table-column label="用户" min-width="140">
                    <template #default="{ row }">
                        <div class="user-cell">
                            <el-avatar :size="32" :style="{ background: row.avatar }">
                                {{ row.username.charAt(0) }}
                            </el-avatar>
                            <span>{{ row.username }}</span>
                        </div>
                    </template>
                </el-table-column>
                <el-table-column label="心情" width="130" align="center">
                    <template #default="{ row }">
                        <div class="mood-cell">
                            <span class="mood-emoji">{{ getMoodEmoji(row.mood) }}</span>
                            <el-tag
                                :color="getMoodColor(row.mood)"
                                effect="dark"
                                class="mood-tag"
                            >
                                {{ getMoodLabel(row.mood) }}
                            </el-tag>
                        </div>
                    </template>
                </el-table-column>
                <el-table-column prop="title" label="标题" min-width="160" show-overflow-tooltip />
                <el-table-column prop="content" label="内容摘要" min-width="240" show-overflow-tooltip />
                <el-table-column label="标签" width="180">
                    <template #default="{ row }">
                        <div class="tags-cell" v-if="row.tags?.length">
                            <el-tag
                                v-for="tag in row.tags"
                                :key="tag"
                                size="small"
                                effect="plain"
                            >
                                {{ tag }}
                            </el-tag>
                        </div>
                        <span v-else class="text-muted">-</span>
                    </template>
                </el-table-column>
                <el-table-column prop="date" label="日期" width="120" align="center" />
                <el-table-column prop="time" label="时间" width="80" align="center" />
                <el-table-column label="操作" width="160" align="center" fixed="right">
                    <template #default="{ row }">
                        <el-button type="primary" link @click="handleView(row)">
                            <el-icon><View /></el-icon>详情
                        </el-button>
                        <el-button type="danger" link @click="handleDelete(row)">
                            <el-icon><Delete /></el-icon>删除
                        </el-button>
                    </template>
                </el-table-column>
            </el-table>

            <!-- 分页 -->
            <div class="pagination-container">
                <el-pagination
                    v-model:current-page="pagination.page"
                    v-model:page-size="pagination.pageSize"
                    :page-sizes="[10, 20, 50, 100]"
                    :total="pagination.total"
                    background
                    layout="total, sizes, prev, pager, next, jumper"
                    @size-change="handleSizeChange"
                    @current-change="handleCurrentChange"
                />
            </div>
        </div>

        <!-- 详情弹窗 -->
        <el-dialog
            v-model="detailVisible"
            title="情感日志详情"
            width="600px"
            @closed="handleDetailClosed"
        >
            <div v-loading="detailLoading" class="detail-content">
                <template v-if="currentDetail">
                    <!-- 用户与时间信息 -->
                    <div class="detail-meta">
                        <div class="meta-row">
                            <el-avatar :size="44" :style="{ background: currentDetail.avatar }">
                                {{ currentDetail.username.charAt(0) }}
                            </el-avatar>
                            <div class="meta-info">
                                <div class="meta-name">{{ currentDetail.username }}</div>
                                <div class="meta-time">{{ currentDetail.date }} {{ currentDetail.time }}</div>
                            </div>
                            <div class="meta-mood">
                                <span class="big-emoji">{{ getMoodEmoji(currentDetail.mood) }}</span>
                                <el-tag :color="getMoodColor(currentDetail.mood)" effect="dark">
                                    {{ getMoodLabel(currentDetail.mood) }}
                                </el-tag>
                            </div>
                        </div>
                    </div>

                    <!-- 日志内容 -->
                    <div class="detail-body">
                        <div class="detail-section">
                            <div class="section-label">标题</div>
                            <div class="section-content">{{ currentDetail.title }}</div>
                        </div>
                        <div class="detail-section">
                            <div class="section-label">内容</div>
                            <div class="section-content text-content">{{ currentDetail.content }}</div>
                        </div>
                        <div class="detail-section" v-if="currentDetail.tags?.length">
                            <div class="section-label">标签</div>
                            <div class="section-content">
                                <el-tag
                                    v-for="tag in currentDetail.tags"
                                    :key="tag"
                                    size="small"
                                    effect="plain"
                                    class="detail-tag"
                                >
                                    {{ tag }}
                                </el-tag>
                            </div>
                        </div>
                    </div>
                </template>
            </div>
        </el-dialog>
    </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
    Refresh, View, Delete, EditPen, UserFilled, Document, TrendCharts
} from '@element-plus/icons-vue'
import PageHead from '@/components/PageHead.vue'
import TableSearch from '@/components/TableSearch.vue'
import {
    getEmotionList,
    getEmotionDetail,
    deleteEmotion,
    getEmotionAdminStats,
    getMoodOptions
} from '@/api/emotional'

// ====== 元数据 ======
const moodOptions = getMoodOptions()

// ====== 状态 ======
const loading = ref(false)
const statsLoading = ref(false)
const detailLoading = ref(false)
const detailVisible = ref(false)
const tableData = ref([])
const currentDetail = ref(null)

const pagination = reactive({
    page: 1,
    pageSize: 10,
    total: 0
})

const searchParams = reactive({
    username: '',
    mood: '',
    date: ''
})

// 搜索表单配置
const formItem = [
    { label: '用户名', prop: 'username', comp: 'input', placeholder: '请输入用户名' },
    {
        label: '心情',
        prop: 'mood',
        comp: 'select',
        options: moodOptions.map(m => ({ label: `${m.emoji} ${m.label}`, value: m.value })),
        placeholder: '请选择心情'
    },
    { label: '日期', prop: 'date', comp: 'input', placeholder: '如 2026-08-05' }
]

// 顶部统计卡片
const statCards = reactive([
    { key: 'todayCount', theme: 'blue', icon: EditPen, data: { label: '今日记录数', value: 0 } },
    { key: 'totalUsers', theme: 'green', icon: UserFilled, data: { label: '记录用户数', value: 0 } },
    { key: 'totalRecords', theme: 'orange', icon: Document, data: { label: '累计日志数', value: 0 } },
    { key: 'avgMood', theme: 'red', icon: TrendCharts, data: { label: '平均心情指数', value: '-' } }
])

// ====== 数据拉取 ======
const fetchList = async () => {
    loading.value = true
    try {
        const { data } = await getEmotionList({
            page: pagination.page,
            pageSize: pagination.pageSize,
            ...searchParams
        })
        // 防御：Mock 返回 { data: { code, msg, data: { list, total } } }，业务数据在 data.data 中
        tableData.value = data?.data?.list || []
        pagination.total = data?.data?.total || 0
    } catch (error) {
        console.error('获取情感日志失败', error)
        tableData.value = []
        pagination.total = 0
    } finally {
        loading.value = false
    }
}

const fetchStats = async () => {
    statsLoading.value = true
    try {
        const { data } = await getEmotionAdminStats()
        const statsData = data?.data || {}
        statCards.forEach(card => {
            const item = statsData[card.key]
            if (item) card.data.value = item.value
        })
    } catch (error) {
        console.error('获取统计失败', error)
    } finally {
        statsLoading.value = false
    }
}

const refreshAll = () => {
    fetchList()
    fetchStats()
}

// ====== 事件处理 ======
const handleSearch = (params) => {
    Object.assign(searchParams, params)
    pagination.page = 1
    fetchList()
}

const handleSizeChange = (val) => {
    pagination.pageSize = val
    pagination.page = 1
    fetchList()
}

const handleCurrentChange = (val) => {
    pagination.page = val
    fetchList()
}

const handleView = async (row) => {
    detailVisible.value = true
    detailLoading.value = true
    try {
        const { data } = await getEmotionDetail(row.id)
        currentDetail.value = data?.data || null
    } catch (error) {
        ElMessage.error('获取详情失败')
        console.error(error)
    } finally {
        detailLoading.value = false
    }
}

const handleDetailClosed = () => {
    currentDetail.value = null
}

const handleDelete = async (row) => {
    try {
        await ElMessageBox.confirm(
            `确定要删除「${row.username}」在 ${row.date} 的情感日志吗？`,
            '提示',
            { type: 'warning' }
        )
        await deleteEmotion(row.id)
        ElMessage.success('删除成功')
        if (tableData.value.length === 1 && pagination.page > 1) {
            pagination.page--
        }
        fetchList()
        fetchStats()
    } catch {}
}

// ====== 工具函数 ======
const getMoodEmoji = (value) => {
    return moodOptions.find(m => m.value === value)?.emoji || '😐'
}

const getMoodLabel = (value) => {
    return moodOptions.find(m => m.value === value)?.label || '未知'
}

const getMoodColor = (value) => {
    return moodOptions.find(m => m.value === value)?.color || '#909399'
}

// ====== 初始化 ======
onMounted(() => {
    fetchList()
    fetchStats()
})
</script>

<style scoped>
.emotional-container {
    padding: 20px;
}

/* ====== 统计卡片 ====== */
.stat-cards {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    margin-bottom: 20px;
}

.stat-card {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 18px 20px;
    background: #fff;
    border-radius: 10px;
    border: 1px solid #ebeef5;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
    transition: all 0.28s;
}

.stat-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
}

.stat-card__icon {
    width: 52px;
    height: 52px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 10px;
    color: #fff;
    flex-shrink: 0;
}

.stat-card--blue .stat-card__icon { background: linear-gradient(135deg, #4facfe 0%, #00c6fb 100%); }
.stat-card--green .stat-card__icon { background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); }
.stat-card--red .stat-card__icon { background: linear-gradient(135deg, #fa709a 0%, #fee140 100%); }
.stat-card--orange .stat-card__icon { background: linear-gradient(135deg, #f6d365 0%, #fda085 100%); }

.stat-card__label {
    font-size: 13px;
    color: #909399;
    margin-bottom: 4px;
}

.stat-card__value {
    font-size: 24px;
    font-weight: 600;
    color: #303133;
    line-height: 1.2;
}

/* ====== 表格 ====== */
.emotional-table {
    margin-top: 20px;
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.user-cell {
    display: flex;
    align-items: center;
    gap: 8px;
}

.mood-cell {
    display: flex;
    align-items: center;
    gap: 6px;
    justify-content: center;
}

.mood-emoji {
    font-size: 20px;
}

.mood-tag {
    border: none;
    color: #fff;
}

.tags-cell {
    display: flex;
    gap: 4px;
    flex-wrap: wrap;
}

.text-muted {
    color: #c0c4cc;
}

.pagination-container {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
}

/* ====== 详情弹窗 ====== */
.detail-content {
    min-height: 200px;
}

.detail-meta {
    padding-bottom: 16px;
    margin-bottom: 16px;
    border-bottom: 1px solid #ebeef5;
}

.meta-row {
    display: flex;
    align-items: center;
    gap: 12px;
}

.meta-info {
    flex: 1;
}

.meta-name {
    font-size: 15px;
    font-weight: 600;
    color: #303133;
}

.meta-time {
    font-size: 12px;
    color: #909399;
    margin-top: 2px;
}

.meta-mood {
    display: flex;
    align-items: center;
    gap: 8px;
}

.big-emoji {
    font-size: 32px;
}

.detail-body {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.detail-section {
    .section-label {
        font-size: 12px;
        color: #909399;
        margin-bottom: 6px;
    }

    .section-content {
        font-size: 14px;
        color: #303133;
        line-height: 1.6;
    }

    .text-content {
        background: #f5f7fa;
        border-radius: 8px;
        padding: 12px 14px;
        white-space: pre-wrap;
        word-break: break-word;
    }
}

.detail-tag {
    margin-right: 6px;
    margin-bottom: 4px;
}

/* ====== 响应式 ====== */
@media (max-width: 1200px) {
    .stat-cards {
        grid-template-columns: repeat(2, 1fr);
    }
}

@media (max-width: 768px) {
    .stat-cards {
        grid-template-columns: 1fr;
    }
}
</style>
