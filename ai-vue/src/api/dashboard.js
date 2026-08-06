import request from '@/utils/request'

// 是否使用 mock 数据（开发阶段设为 true，后端完成后设为 false）
const USE_MOCK = true

// Mock 延迟函数
const mockDelay = (ms = 400) => new Promise(resolve => setTimeout(resolve, ms))

// 顶部四个心理数据状态卡片
export const getStatCards = async () => {
    if (USE_MOCK) {
        await mockDelay()
        return {
            data: {
                code: 200,
                msg: '获取成功',
                data: {
                    // 活跃用户数（本周使用 AI 助手 / 记录日志的用户）
                    activeUsers: { value: 1284, trend: 12.5, label: '本周活跃用户' },
                    // 平均心理指数（0-100，越高代表心理状态越好）
                    avgScore: { value: 72.6, trend: 3.2, label: '平均心理指数' },
                    // 高危用户数（压力指数高、需要重点关注）
                    highRiskUsers: { value: 38, trend: -8.4, label: '高危用户数' },
                    // 情感日志总数
                    journalCount: { value: 8623, trend: 24.7, label: '累计情感日志' }
                }
            }
        }
    }
    return request({ url: '/dashboard/stat-cards', method: 'get' })
}

// 心理趋势数据（近 7 天）
export const getMoodTrend = async () => {
    if (USE_MOCK) {
        await mockDelay()
        return {
            data: {
                code: 200,
                msg: '获取成功',
                data: {
                    dates: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
                    // 焦虑指数（0-100，越高越焦虑）
                    anxiety: [42, 48, 45, 52, 47, 38, 35],
                    // 抑郁指数
                    depression: [35, 38, 36, 40, 37, 32, 30],
                    // 平静指数
                    calm: [58, 55, 60, 57, 63, 70, 72],
                    // 平均心理指数
                    score: [68, 70, 71, 69, 73, 76, 75]
                }
            }
        }
    }
    return request({ url: '/dashboard/mood-trend', method: 'get' })
}

// 压力跟踪数据（压力等级分布）
export const getStressTracking = async () => {
    if (USE_MOCK) {
        await mockDelay()
        return {
            data: {
                code: 200,
                msg: '获取成功',
                data: {
                    // 近 6 个月每月各压力等级用户数
                    months: ['3月', '4月', '5月', '6月', '7月', '8月'],
                    // 低压力用户
                    low: [620, 680, 720, 750, 810, 860],
                    // 中等压力
                    medium: [380, 360, 340, 320, 290, 270],
                    // 高压力
                    high: [150, 140, 120, 110, 95, 78],
                    // 极高压力（高危）
                    critical: [42, 48, 45, 50, 41, 38]
                }
            }
        }
    }
    return request({ url: '/dashboard/stress-tracking', method: 'get' })
}

// 情绪分布（用户当前主要情绪占比）
export const getEmotionDistribution = async () => {
    if (USE_MOCK) {
        await mockDelay()
        return {
            data: {
                code: 200,
                msg: '获取成功',
                data: [
                    { name: '平静', value: 38 },
                    { name: '愉悦', value: 26 },
                    { name: '焦虑', value: 18 },
                    { name: '低落', value: 12 },
                    { name: '抑郁', value: 6 }
                ]
            }
        }
    }
    return request({ url: '/dashboard/emotion-distribution', method: 'get' })
}
