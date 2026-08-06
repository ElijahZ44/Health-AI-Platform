<template>
    <div class="dashboard" v-loading="loading">
        <!-- 页面头部 -->
        <div class="page-header">
            <div class="header-left">
                <h2 class="page-title">数据分析</h2>
                <p class="page-subtitle">心理健康数据概览 · 实时追踪用户心理状态</p>
            </div>
            <div class="header-right">
                <el-radio-group v-model="dateRange" size="small" @change="fetchAllData">
                    <el-radio-button label="week">近 7 天</el-radio-button>
                    <el-radio-button label="month">近 30 天</el-radio-button>
                </el-radio-group>
                <el-button :icon="Refresh" circle @click="fetchAllData" />
            </div>
        </div>

        <!-- 4 个心理数据状态卡片 -->
        <div class="stat-cards">
            <div
                v-for="card in statCards"
                :key="card.key"
                class="stat-card"
                :class="`stat-card--${card.theme}`"
            >
                <div class="stat-card__icon">
                    <el-icon :size="28">
                        <component :is="card.icon" />
                    </el-icon>
                </div>
                <div class="stat-card__body">
                    <div class="stat-card__label">{{ card.data.label }}</div>
                    <div class="stat-card__value">{{ formatValue(card.data) }}</div>
                    <div class="stat-card__trend" :class="trendClass(card)">
                        <el-icon :size="12">
                            <CaretTop v-if="card.data.trend > 0" />
                            <CaretBottom v-else-if="card.data.trend < 0" />
                            <Minus v-else />
                        </el-icon>
                        <span>{{ Math.abs(card.data.trend) }}%</span>
                        <span class="trend-text">较上周</span>
                    </div>
                </div>
            </div>
        </div>

        <!-- 心理趋势图（折线图） -->
        <div class="chart-block chart-block--trend">
            <div class="chart-header">
                <h3 class="chart-title">心理趋势追踪</h3>
                <p class="chart-desc">近 7 天用户群体焦虑、抑郁、平静指数及平均心理指数变化</p>
            </div>
            <div ref="moodChartRef" class="chart-canvas chart-canvas--trend"></div>
        </div>

        <!-- 下方两个图表并排 -->
        <div class="chart-row">
            <!-- 压力跟踪图（柱状图） -->
            <div class="chart-block chart-block--stress">
                <div class="chart-header">
                    <h3 class="chart-title">压力等级跟踪</h3>
                    <p class="chart-desc">近 6 个月各压力等级用户分布</p>
                </div>
                <div ref="stressChartRef" class="chart-canvas"></div>
            </div>

            <!-- 情绪分布（饼图） -->
            <div class="chart-block chart-block--pie">
                <div class="chart-header">
                    <h3 class="chart-title">情绪状态分布</h3>
                    <p class="chart-desc">当前用户群体主要情绪占比</p>
                </div>
                <div ref="emotionChartRef" class="chart-canvas"></div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeUnmount, nextTick, markRaw } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import {
    Refresh,
    UserFilled,
    TrendCharts,
    WarningFilled,
    Document,
    CaretTop,
    CaretBottom,
    Minus
} from '@element-plus/icons-vue'
import {
    getStatCards,
    getMoodTrend,
    getStressTracking,
    getEmotionDistribution
} from '@/api/dashboard'

// ====== 状态 ======
const loading = ref(false)
const dateRange = ref('week')

// 4 个状态卡片数据
// reverseTrend: 该指标下降为正面（如高危用户数下降是好事）
const statCards = reactive([
    { key: 'activeUsers', theme: 'blue', icon: UserFilled, reverseTrend: false, data: { label: '本周活跃用户', value: 0, trend: 0 } },
    { key: 'avgScore', theme: 'green', icon: TrendCharts, reverseTrend: false, data: { label: '平均心理指数', value: 0, trend: 0 } },
    { key: 'highRiskUsers', theme: 'red', icon: WarningFilled, reverseTrend: true, data: { label: '高危用户数', value: 0, trend: 0 } },
    { key: 'journalCount', theme: 'orange', icon: Document, reverseTrend: false, data: { label: '累计情感日志', value: 0, trend: 0 } }
])

// ====== 图表实例（使用 markRaw 避免 Vue 响应式代理 echarts 内部对象）======
const moodChartRef = ref(null)
const stressChartRef = ref(null)
const emotionChartRef = ref(null)
let moodChart = null
let stressChart = null
let emotionChart = null

// ====== 数据格式化 ======
const formatValue = (data) => {
    if (data.label.includes('指数')) return data.value.toFixed(1)
    return data.value.toLocaleString()
}

const trendClass = (card) => {
    const trend = card.data.trend
    if (trend === 0) return 'trend-flat'
    // 默认：上升为正面（绿色）、下降为负面（红色）
    // reverseTrend=true 的指标（如高危用户数）：下降为正面（绿色）、上升为负面（红色）
    const isPositive = card.reverseTrend ? trend < 0 : trend > 0
    return isPositive ? 'trend-up' : 'trend-down'
}

// ====== 拉取数据 ======
const fetchAllData = async () => {
    loading.value = true
    try {
        await Promise.all([
            fetchStatCards(),
            fetchMoodTrend(),
            fetchStressTracking(),
            fetchEmotionDistribution()
        ])
    } catch (error) {
        ElMessage.error('数据加载失败，请刷新重试')
        console.error('Dashboard 数据加载失败:', error)
    } finally {
        loading.value = false
    }
}

const fetchStatCards = async () => {
    const res = await getStatCards()
    const data = res.data.data
    statCards.forEach(card => {
        const item = data[card.key]
        if (item) {
            card.data.value = item.value
            card.data.trend = item.trend
        }
    })
}

const fetchMoodTrend = async () => {
    const res = await getMoodTrend()
    const data = res.data.data
    await nextTick()
    renderMoodChart(data)
}

const fetchStressTracking = async () => {
    const res = await getStressTracking()
    const data = res.data.data
    await nextTick()
    renderStressChart(data)
}

const fetchEmotionDistribution = async () => {
    const res = await getEmotionDistribution()
    const data = res.data.data
    await nextTick()
    renderEmotionChart(data)
}

// ====== 图表渲染 ======
const renderMoodChart = (data) => {
    if (!moodChart) moodChart = markRaw(echarts.init(moodChartRef.value))
    moodChart.setOption({
        tooltip: { trigger: 'axis' },
        legend: { data: ['焦虑指数', '抑郁指数', '平静指数', '平均心理指数'], top: 0 },
        grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
        xAxis: { type: 'category', boundaryGap: false, data: data.dates },
        yAxis: { type: 'value', min: 0, max: 100, axisLabel: { formatter: '{value}' } },
        series: [
            { name: '焦虑指数', type: 'line', smooth: true, data: data.anxiety, itemStyle: { color: '#ee6666' }, areaStyle: { opacity: 0.1 } },
            { name: '抑郁指数', type: 'line', smooth: true, data: data.depression, itemStyle: { color: '#fac858' } },
            { name: '平静指数', type: 'line', smooth: true, data: data.calm, itemStyle: { color: '#91cc75' } },
            { name: '平均心理指数', type: 'line', smooth: true, data: data.score, itemStyle: { color: '#5470c6' }, lineStyle: { width: 3 } }
        ]
    })
}

const renderStressChart = (data) => {
    if (!stressChart) stressChart = markRaw(echarts.init(stressChartRef.value))
    stressChart.setOption({
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        legend: { top: 0 },
        grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
        xAxis: { type: 'category', data: data.months },
        yAxis: { type: 'value' },
        series: [
            { name: '低压力', type: 'bar', stack: 'total', data: data.low, itemStyle: { color: '#91cc75' } },
            { name: '中等压力', type: 'bar', stack: 'total', data: data.medium, itemStyle: { color: '#fac858' } },
            { name: '高压力', type: 'bar', stack: 'total', data: data.high, itemStyle: { color: '#fc8452' } },
            { name: '极高压力', type: 'bar', stack: 'total', data: data.critical, itemStyle: { color: '#ee6666' } }
        ]
    })
}

const renderEmotionChart = (data) => {
    if (!emotionChart) emotionChart = markRaw(echarts.init(emotionChartRef.value))
    emotionChart.setOption({
        tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
        legend: { bottom: 0, left: 'center' },
        series: [{
            type: 'pie',
            radius: ['40%', '70%'],
            center: ['50%', '45%'],
            avoidLabelOverlap: true,
            itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
            label: { show: true, formatter: '{b}\n{d}%' },
            data: [
                { value: data[0].value, name: data[0].name, itemStyle: { color: '#91cc75' } },
                { value: data[1].value, name: data[1].name, itemStyle: { color: '#5470c6' } },
                { value: data[2].value, name: data[2].name, itemStyle: { color: '#ee6666' } },
                { value: data[3].value, name: data[3].name, itemStyle: { color: '#fac858' } },
                { value: data[4].value, name: data[4].name, itemStyle: { color: '#9a60b4' } }
            ]
        }]
    })
}

// ====== 窗口尺寸自适应 ======
const handleResize = () => {
    moodChart?.resize()
    stressChart?.resize()
    emotionChart?.resize()
}

// ====== 生命周期 ======
onMounted(() => {
    fetchAllData()
    window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
    // 销毁 echarts 实例，避免内存泄漏
    moodChart?.dispose()
    stressChart?.dispose()
    emotionChart?.dispose()
    moodChart = null
    stressChart = null
    emotionChart = null
    window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.dashboard {
    padding: 20px;
}

/* ====== 页面头部 ====== */
.page-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20px;
}

.page-title {
    font-size: 22px;
    font-weight: 600;
    color: #303133;
    margin: 0 0 4px;
}

.page-subtitle {
    font-size: 13px;
    color: #909399;
    margin: 0;
}

.header-right {
    display: flex;
    align-items: center;
    gap: 12px;
}

/* ====== 4 个状态卡片 ====== */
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
    padding: 20px;
    background: #fff;
    border-radius: 12px;
    border: 1px solid #ebeef5;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
    transition: all 0.28s;
}

.stat-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
}

.stat-card__icon {
    width: 56px;
    height: 56px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 12px;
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
    margin-bottom: 6px;
}

.stat-card__value {
    font-size: 26px;
    font-weight: 600;
    color: #303133;
    line-height: 1.2;
    margin-bottom: 6px;
}

.stat-card__trend {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
}

.trend-up { color: #67c23a; }
.trend-down { color: #f56c6c; }
.trend-flat { color: #909399; }

.trend-text {
    color: #c0c4cc;
    margin-left: 2px;
}

/* ====== 图表容器 ====== */
.chart-block {
    background: #fff;
    border-radius: 12px;
    border: 1px solid #ebeef5;
    padding: 20px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.chart-header {
    margin-bottom: 12px;
}

.chart-title {
    font-size: 16px;
    font-weight: 600;
    color: #303133;
    margin: 0 0 4px;
}

.chart-desc {
    font-size: 12px;
    color: #909399;
    margin: 0;
}

.chart-canvas {
    width: 100%;
    height: 320px;
}

.chart-canvas--trend {
    height: 360px;
}

/* ====== 下方两个图表并排 ====== */
.chart-row {
    display: grid;
    grid-template-columns: 1.4fr 1fr;
    gap: 16px;
    margin-top: 16px;
}

/* ====== 响应式 ====== */
@media (max-width: 1200px) {
    .stat-cards {
        grid-template-columns: repeat(2, 1fr);
    }
    .chart-row {
        grid-template-columns: 1fr;
    }
}

@media (max-width: 768px) {
    .stat-cards {
        grid-template-columns: 1fr;
    }
    .page-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
    }
}
</style>
