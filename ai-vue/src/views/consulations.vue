<template>
    <div>
        <PageHead title="咨询记录">
            <template #buttons>
                <el-button :icon="Refresh" @click="fetchList">刷新</el-button>
            </template>
        </PageHead>

        <div class="consultation-container">
            <!-- 顶部统计卡片 -->
            <div class="stat-cards" v-loading="statsLoading">
                <div v-for="card in statCards" :key="card.key" class="stat-card" :class="`stat-card--${card.theme}`">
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

            <!-- 咨询记录表格 -->
            <el-table
                v-loading="loading"
                :data="tableData"
                style="width: 100%"
                stripe
                class="consultation-table"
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
                <el-table-column label="咨询主题" width="120" align="center">
                    <template #default="{ row }">
                        <el-tag effect="plain" type="info">{{ row.topicName }}</el-tag>
                    </template>
                </el-table-column>
                <el-table-column prop="summary" label="用户问题摘要" min-width="220" show-overflow-tooltip />
                <el-table-column prop="aiSummary" label="AI 回复摘要" min-width="220" show-overflow-tooltip />
                <el-table-column label="情绪状态" width="110" align="center">
                    <template #default="{ row }">
                        <el-tag :color="getEmotionColor(row.emotion)" effect="dark" class="emotion-tag">
                            {{ getEmotionName(row.emotion) }}
                        </el-tag>
                        <span class="emotion-level">L{{ row.emotionLevel }}</span>
                    </template>
                </el-table-column>
                <el-table-column label="对话轮数" width="90" align="center">
                    <template #default="{ row }">{{ row.rounds }} 轮</template>
                </el-table-column>
                <el-table-column prop="durationText" label="时长" width="100" align="center" />
                <el-table-column prop="createTime" label="咨询时间" width="170" align="center" />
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

        <!-- 详情弹窗：完整对话 -->
        <el-dialog
            v-model="detailVisible"
            title="咨询对话详情"
            width="720px"
            @closed="handleDetailClosed"
        >
            <div v-loading="detailLoading" class="detail-content">
                <template v-if="currentDetail">
                    <!-- 用户与咨询元信息 -->
                    <div class="detail-meta">
                        <div class="meta-row">
                            <el-avatar :size="40" :style="{ background: currentDetail.avatar }">
                                {{ currentDetail.username.charAt(0) }}
                            </el-avatar>
                            <div class="meta-info">
                                <div class="meta-name">{{ currentDetail.username }}</div>
                                <div class="meta-time">{{ currentDetail.createTime }}</div>
                            </div>
                            <div class="meta-tags">
                                <el-tag effect="plain" type="info">{{ currentDetail.topicName }}</el-tag>
                                <el-tag :color="getEmotionColor(currentDetail.emotion)" effect="dark">
                                    {{ getEmotionName(currentDetail.emotion) }} L{{ currentDetail.emotionLevel }}
                                </el-tag>
                                <el-tag effect="plain">{{ currentDetail.durationText }}</el-tag>
                            </div>
                        </div>
                    </div>

                    <!-- 对话气泡 -->
                    <div class="chat-thread">
                        <div
                            v-for="(msg, idx) in currentDetail.messages"
                            :key="idx"
                            class="chat-bubble"
                            :class="msg.role === 'user' ? 'chat-bubble--user' : 'chat-bubble--ai'"
                        >
                            <div class="bubble-avatar">
                                <el-icon :size="16">
                                    <User v-if="msg.role === 'user'" />
                                    <ChatDotRound v-else />
                                </el-icon>
                            </div>
                            <div class="bubble-body">
                                <div class="bubble-role">{{ msg.role === 'user' ? currentDetail.username : 'AI 助手' }}</div>
                                <div class="bubble-text">{{ msg.content }}</div>
                                <div class="bubble-time">{{ msg.time }}</div>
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
    Refresh, View, Delete, ChatDotRound, User,
    ChatLineRound, UserFilled, Timer, WarningFilled
} from '@element-plus/icons-vue'
import PageHead from '@/components/PageHead.vue'
import TableSearch from '@/components/TableSearch.vue'
import {
    getConsultationList,
    getConsultationDetail,
    deleteConsultation,
    getConsultationStats,
    getTopicList,
    getEmotionList
} from '@/api/consultation'

// ====== 状态 ======
const loading = ref(false)
const statsLoading = ref(false)
const detailLoading = ref(false)
const detailVisible = ref(false)
const tableData = ref([])
const currentDetail = ref(null)
const topicOptions = ref([])
const emotionList = getEmotionList()

const pagination = reactive({
    page: 1,
    pageSize: 10,
    total: 0
})

const searchParams = reactive({
    username: '',
    emotion: '',
    topicId: ''
})

// 搜索表单配置
const formItem = [
    { label: '用户名', prop: 'username', comp: 'input', placeholder: '请输入用户名' },
    {
        label: '咨询主题',
        prop: 'topicId',
        comp: 'select',
        options: [],
        placeholder: '请选择主题'
    },
    {
        label: '情绪状态',
        prop: 'emotion',
        comp: 'select',
        options: emotionList.map(e => ({ label: e.name, value: e.key })),
        placeholder: '请选择情绪'
    }
]

// 顶部统计卡片
const statCards = reactive([
    { key: 'todayCount', theme: 'blue', icon: ChatLineRound, data: { label: '今日咨询数', value: 0 } },
    { key: 'totalUsers', theme: 'green', icon: UserFilled, data: { label: '咨询用户数', value: 0 } },
    { key: 'avgDuration', theme: 'orange', icon: Timer, data: { label: '平均时长(分钟)', value: 0 } },
    { key: 'anxietyRate', theme: 'red', icon: WarningFilled, data: { label: '焦虑情绪占比(%)', value: 0 } }
])

// ====== 数据拉取 ======
const fetchList = async () => {
    loading.value = true
    try {
        const { data } = await getConsultationList({
            page: pagination.page,
            pageSize: pagination.pageSize,
            ...searchParams
        })
        tableData.value = data?.data?.list || []
        pagination.total = data?.data?.total || 0
    } catch (error) {
        console.error('获取咨询记录失败', error)
        tableData.value = []
        pagination.total = 0
    } finally {
        loading.value = false
    }
}

const fetchStats = async () => {
    statsLoading.value = true
    try {
        const { data } = await getConsultationStats()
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

const fetchTopics = async () => {
    try {
        const { data } = await getTopicList()
        const topics = data?.data || []
        topicOptions.value = topics
        // 把主题选项同步到搜索表单
        const topicItem = formItem.find(i => i.prop === 'topicId')
        if (topicItem) {
            topicItem.options = topics.map(t => ({ label: t.name, value: t.id }))
        }
    } catch (error) {
        console.error('获取主题列表失败', error)
    }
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
        const { data } = await getConsultationDetail(row.id)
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
        await ElMessageBox.confirm(`确定要删除「${row.username}」的咨询记录吗？`, '提示', {
            type: 'warning'
        })
        await deleteConsultation(row.id)
        ElMessage.success('删除成功')
        // 如果当前页删完没数据了，自动回退一页
        if (tableData.value.length === 1 && pagination.page > 1) {
            pagination.page--
        }
        fetchList()
        fetchStats()
    } catch {}
}

// ====== 工具函数 ======
const getEmotionName = (key) => {
    const e = emotionList.find(i => i.key === key)
    return e ? e.name : key
}

const getEmotionColor = (key) => {
    const e = emotionList.find(i => i.key === key)
    return e ? e.color : '#909399'
}

// ====== 初始化 ======
onMounted(() => {
    fetchTopics()
    fetchList()
    fetchStats()
})
</script>

<style scoped>
.consultation-container {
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
.consultation-table {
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

.emotion-tag {
    border: none;
    color: #fff;
}

.emotion-level {
    margin-left: 6px;
    font-size: 12px;
    color: #909399;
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

.meta-tags {
    display: flex;
    gap: 8px;
}

.chat-thread {
    max-height: 480px;
    overflow-y: auto;
    padding: 4px 0;
}

.chat-bubble {
    display: flex;
    gap: 10px;
    margin-bottom: 18px;
}

.bubble-avatar {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    flex-shrink: 0;
}

.chat-bubble--user .bubble-avatar {
    background: #5470c6;
}

.chat-bubble--ai .bubble-avatar {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.bubble-body {
    flex: 1;
    background: #f5f7fa;
    border-radius: 10px;
    padding: 10px 14px;
}

.chat-bubble--ai .bubble-body {
    background: #ecf5ff;
}

.bubble-role {
    font-size: 12px;
    color: #909399;
    margin-bottom: 4px;
}

.bubble-text {
    font-size: 14px;
    color: #303133;
    line-height: 1.6;
    white-space: pre-wrap;
    word-break: break-word;
}

.bubble-time {
    font-size: 11px;
    color: #c0c4cc;
    margin-top: 6px;
    text-align: right;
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
