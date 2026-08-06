<template>
    <div class="emotional-page">
        <div class="page-header">
            <div class="header-left">
                <h2>情感日志</h2>
                <p>记录每天的心情，了解自己的情绪变化</p>
            </div>
            <el-button type="primary" @click="handleAdd">
                <el-icon><Plus /></el-icon>记录今日心情
            </el-button>
        </div>

        <el-row :gutter="20">
            <el-col :span="8">
                <!-- 统计卡片 -->
                <div class="stats-card" v-loading="statsLoading">
                    <h3>我的统计</h3>
                    <div class="stats-grid">
                        <div class="stat-item" v-for="s in statCards" :key="s.key">
                            <div class="stat-value">{{ s.value }}</div>
                            <div class="stat-label">{{ s.label }}</div>
                        </div>
                    </div>
                </div>

                <!-- 心情等级图例 -->
                <div class="mood-legend">
                    <h4>心情等级</h4>
                    <div class="legend-item" v-for="mood in moodOptions" :key="mood.value">
                        <span class="emoji">{{ mood.emoji }}</span>
                        <span class="label">{{ mood.label }}</span>
                    </div>
                </div>

                <!-- 月份筛选 -->
                <div class="filter-card">
                    <h4>筛选</h4>
                    <el-select
                        v-model="filterMonth"
                        placeholder="选择月份"
                        clearable
                        style="width: 100%"
                        @change="fetchList"
                    >
                        <el-option
                            v-for="m in monthOptions"
                            :key="m.value"
                            :label="m.label"
                            :value="m.value"
                        />
                    </el-select>
                    <el-select
                        v-model="filterMood"
                        placeholder="心情等级"
                        clearable
                        style="width: 100%; margin-top: 10px;"
                        @change="fetchList"
                    >
                        <el-option
                            v-for="mood in moodOptions"
                            :key="mood.value"
                            :label="`${mood.emoji} ${mood.label}`"
                            :value="mood.value"
                        />
                    </el-select>
                </div>
            </el-col>

            <el-col :span="16">
                <!-- 日志卡片列表 -->
                <div class="diary-list" v-loading="loading">
                    <div class="diary-card" v-for="diary in diaryList" :key="diary.id">
                        <div class="diary-date">
                            <div class="day">{{ diary.date.slice(8, 10) }}</div>
                            <div class="month">{{ getMonthShort(diary.date) }}</div>
                        </div>
                        <div class="diary-content">
                            <div class="diary-header">
                                <span class="mood-emoji">{{ getMoodEmoji(diary.mood) }}</span>
                                <span class="diary-title">{{ diary.title }}</span>
                                <span class="diary-time">{{ diary.time }}</span>
                            </div>
                            <p class="diary-text">{{ diary.content }}</p>
                            <div class="diary-tags" v-if="diary.tags?.length">
                                <el-tag
                                    v-for="tag in diary.tags"
                                    :key="tag"
                                    size="small"
                                    effect="plain"
                                    class="tag"
                                >
                                    {{ tag }}
                                </el-tag>
                            </div>
                        </div>
                        <div class="diary-actions">
                            <el-button text :icon="Edit" @click="handleEdit(diary)" />
                            <el-button text type="danger" :icon="Delete" @click="handleDelete(diary)" />
                        </div>
                    </div>

                    <el-empty
                        v-if="!loading && diaryList.length === 0"
                        description="还没有记录，开始记录你的第一篇情感日志吧！"
                    />
                </div>
            </el-col>
        </el-row>

        <!-- 新增/编辑弹窗 -->
        <el-dialog
            v-model="dialogVisible"
            :title="dialogTitle"
            width="500px"
            @closed="handleDialogClosed"
        >
            <el-form :model="formData" :rules="formRules" ref="formRef" label-width="80px">
                <el-form-item label="心情" prop="mood">
                    <div class="mood-selector">
                        <div
                            v-for="mood in moodOptions"
                            :key="mood.value"
                            class="mood-option"
                            :class="{ active: formData.mood === mood.value }"
                            @click="formData.mood = mood.value"
                        >
                            <span class="emoji">{{ mood.emoji }}</span>
                            <span class="label">{{ mood.label }}</span>
                        </div>
                    </div>
                </el-form-item>
                <el-form-item label="标题" prop="title">
                    <el-input v-model="formData.title" placeholder="给今天的心情起个标题" />
                </el-form-item>
                <el-form-item label="内容" prop="content">
                    <el-input
                        v-model="formData.content"
                        type="textarea"
                        :rows="4"
                        placeholder="写下此刻的感受..."
                    />
                </el-form-item>
                <el-form-item label="标签">
                    <el-select
                        v-model="formData.tags"
                        multiple
                        placeholder="选择标签"
                        style="width: 100%"
                    >
                        <el-option
                            v-for="t in tagOptions"
                            :key="t"
                            :label="t"
                            :value="t"
                        />
                    </el-select>
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button @click="dialogVisible = false">取消</el-button>
                <el-button type="primary" :loading="submitting" @click="handleSubmit">保存</el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Edit, Delete } from '@element-plus/icons-vue'
import {
    getMyEmotionList,
    getMyEmotionStats,
    addEmotion,
    updateEmotion,
    deleteEmotion,
    getMoodOptions,
    getTagOptions
} from '@/api/emotional'

// ====== 元数据 ======
const moodOptions = getMoodOptions()
const tagOptions = getTagOptions()

// ====== 状态 ======
const loading = ref(false)
const statsLoading = ref(false)
const submitting = ref(false)
const dialogVisible = ref(false)
const formRef = ref(null)
const isEdit = ref(false)
const editId = ref(null)

const diaryList = ref([])
const filterMonth = ref('')
const filterMood = ref('')

// 月份选项：最近 6 个月
const monthOptions = (() => {
    const arr = []
    const base = new Date(2026, 7, 6) // mock 基准时间
    for (let i = 0; i < 6; i++) {
        const d = new Date(base.getFullYear(), base.getMonth() - i, 1)
        const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
        arr.push({ value, label: `${d.getFullYear()}年${d.getMonth() + 1}月` })
    }
    return arr
})()

// 顶部统计卡片（4 个）
const statCards = reactive([
    { key: 'totalDays', value: 0, label: '累计记录' },
    { key: 'monthDays', value: 0, label: '本月记录' },
    { key: 'avgMood', value: '-', label: '平均心情' },
    { key: 'streak', value: 0, label: '连续天数' }
])

// 弹窗表单
const formData = reactive({
    mood: 3,
    title: '',
    content: '',
    tags: []
})

const formRules = {
    mood: [{ required: true, message: '请选择心情', trigger: 'change' }],
    title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
    content: [{ required: true, message: '请输入内容', trigger: 'blur' }]
}

const dialogTitle = ref('记录今日心情')

// ====== 数据拉取 ======
const fetchList = async () => {
    loading.value = true
    try {
        const { data } = await getMyEmotionList({
            month: filterMonth.value,
            mood: filterMood.value
        })
        // 防御：Mock 返回 { data: { code, msg, data: { list } } }，业务数据在 data.data 中
        diaryList.value = data?.data?.list || []
    } catch (error) {
        console.error('获取情感日志失败', error)
        diaryList.value = []
    } finally {
        loading.value = false
    }
}

const fetchStats = async () => {
    statsLoading.value = true
    try {
        const { data } = await getMyEmotionStats()
        const statsData = data?.data || {}
        statCards.forEach(card => {
            const item = statsData[card.key]
            if (item) card.value = item.value
        })
    } catch (error) {
        console.error('获取统计失败', error)
    } finally {
        statsLoading.value = false
    }
}

// ====== 事件处理 ======
const handleAdd = () => {
    isEdit.value = false
    editId.value = null
    dialogTitle.value = '记录今日心情'
    Object.assign(formData, { mood: 3, title: '', content: '', tags: [] })
    dialogVisible.value = true
}

const handleEdit = (row) => {
    isEdit.value = true
    editId.value = row.id
    dialogTitle.value = '编辑情感日志'
    Object.assign(formData, {
        mood: row.mood,
        title: row.title,
        content: row.content,
        tags: [...(row.tags || [])]
    })
    dialogVisible.value = true
}

const handleSubmit = async () => {
    try {
        await formRef.value.validate()
        submitting.value = true
        if (isEdit.value) {
            await updateEmotion(editId.value, { ...formData })
            ElMessage.success('更新成功')
        } else {
            await addEmotion({ ...formData })
            ElMessage.success('保存成功')
        }
        dialogVisible.value = false
        fetchList()
        fetchStats()
    } catch (error) {
        if (error?.message) ElMessage.error(error.message)
    } finally {
        submitting.value = false
    }
}

const handleDelete = async (row) => {
    try {
        await ElMessageBox.confirm(`确定要删除「${row.title}」吗？`, '提示', {
            type: 'warning'
        })
        await deleteEmotion(row.id)
        ElMessage.success('删除成功')
        fetchList()
        fetchStats()
    } catch {}
}

const handleDialogClosed = () => {
    formRef.value?.resetFields()
}

// ====== 工具函数 ======
const getMoodEmoji = (value) => {
    return moodOptions.find(m => m.value === value)?.emoji || '😐'
}

const getMonthShort = (dateStr) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    return months[Number(dateStr.slice(5, 7)) - 1]
}

// ====== 初始化 ======
onMounted(() => {
    fetchList()
    fetchStats()
})
</script>

<style scoped>
.emotional-page {
    padding: 20px;
}

.page-header {
    background: #fff;
    border-radius: 12px;
    padding: 24px;
    margin-bottom: 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;

    h2 {
        margin: 0 0 8px 0;
    }

    p {
        margin: 0;
        color: #909399;
    }
}

.stats-card {
    background: #fff;
    border-radius: 12px;
    padding: 20px;
    margin-bottom: 16px;

    h3 {
        margin: 0 0 16px 0;
        font-size: 16px;
    }
}

.stats-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
}

.stat-item {
    text-align: center;
    padding: 12px 0;
    background: #f9fafc;
    border-radius: 8px;

    .stat-value {
        font-size: 26px;
        font-weight: 600;
        color: #667eea;
    }

    .stat-label {
        font-size: 12px;
        color: #909399;
        margin-top: 4px;
    }
}

.mood-legend {
    background: #fff;
    border-radius: 12px;
    padding: 20px;
    margin-bottom: 16px;

    h4 {
        margin: 0 0 12px 0;
        font-size: 14px;
    }
}

.legend-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 0;

    .emoji {
        font-size: 20px;
    }

    .label {
        font-size: 13px;
        color: #606266;
    }
}

.filter-card {
    background: #fff;
    border-radius: 12px;
    padding: 20px;

    h4 {
        margin: 0 0 12px 0;
        font-size: 14px;
    }
}

.diary-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.diary-card {
    background: #fff;
    border-radius: 12px;
    padding: 20px;
    display: flex;
    gap: 20px;
    transition: all 0.28s;

    &:hover {
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
    }
}

.diary-date {
    width: 60px;
    text-align: center;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 8px;
    color: #fff;
    padding: 10px;
    flex-shrink: 0;

    .day {
        font-size: 24px;
        font-weight: 600;
    }

    .month {
        font-size: 12px;
        opacity: 0.9;
    }
}

.diary-content {
    flex: 1;
    min-width: 0;
}

.diary-header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;

    .mood-emoji {
        font-size: 24px;
    }

    .diary-title {
        font-size: 16px;
        font-weight: 500;
        color: #303133;
    }

    .diary-time {
        font-size: 12px;
        color: #909399;
        margin-left: auto;
    }
}

.diary-text {
    color: #606266;
    line-height: 1.6;
    margin: 0 0 12px 0;
}

.diary-tags {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;

    .tag {
        font-size: 12px;
    }
}

.diary-actions {
    display: flex;
    flex-direction: column;
    align-self: flex-start;

    .el-button {
        padding: 4px;
    }
}

.mood-selector {
    display: flex;
    gap: 12px;

    .mood-option {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        padding: 12px;
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.3s;
        border: 2px solid transparent;

        &:hover {
            background: #f5f7fa;
        }

        &.active {
            background: #ecf5ff;
            border-color: #409eff;
        }

        .emoji {
            font-size: 32px;
        }

        .label {
            font-size: 12px;
            color: #606266;
        }
    }
}
</style>
