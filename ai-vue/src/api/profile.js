import request from '@/utils/request'

// 是否使用 mock 数据
const USE_MOCK = true
const mockDelay = (ms = 400) => new Promise(resolve => setTimeout(resolve, ms))

/**
 * 获取当前用户个人统计（用户端用）
 * @returns {Promise} 日志数 / 对话数 / 收藏数 / 连续记录天数
 */
export const getMyStats = async () => {
    if (USE_MOCK) {
        await mockDelay()
        return {
            data: {
                code: 200,
                msg: 'success',
                data: {
                    emotionCount: 12,      // 情感日志数
                    consultCount: 5,        // AI 对话数
                    favoriteCount: 3,      // 收藏文章数
                    streakDays: 4,         // 连续记录天数
                    joinDate: '2026-07-15'  // 注册日期
                }
            }
        }
    }
    return request({ url: '/profile/my-stats', method: 'get' })
}

/**
 * 获取管理员个人统计（管理员端用）
 * @returns {Promise} 管理员系统概览
 */
export const getAdminStats = async () => {
    if (USE_MOCK) {
        await mockDelay()
        return {
            data: {
                code: 200,
                msg: 'success',
                data: {
                    articleCount: 8,       // 管理的文章数
                    userCount: 6,          // 平台用户数
                    consultCount: 28,      // 咨询记录数
                    emotionCount: 60,      // 情感日志数
                    joinDate: '2026-07-01', // 注册日期
                    lastLoginAt: '2026-08-06 18:20' // 最近登录时间
                }
            }
        }
    }
    return request({ url: '/profile/admin-stats', method: 'get' })
}
