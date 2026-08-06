import request from '@/utils/request'

// 是否使用 mock 数据（开发阶段设为 true，后端完成后设为 false）
const USE_MOCK = true

// Mock 延迟函数
const mockDelay = (ms = 400) => new Promise(resolve => setTimeout(resolve, ms))

// ====== 心情等级配置（用户端/管理端共用）======
const moodOptions = [
    { value: 5, emoji: '😄', label: '非常开心', color: '#67c23a' },
    { value: 4, emoji: '😊', label: '开心', color: '#95d475' },
    { value: 3, emoji: '😐', label: '平静', color: '#909399' },
    { value: 2, emoji: '😟', label: '难过', color: '#e6a23c' },
    { value: 1, emoji: '😢', label: '非常难过', color: '#f56c6c' }
]

// 标签选项
const tagOptions = ['工作压力', '人际关系', '家庭', '学业', '健康', '爱情', '自我成长', '其他']

// ====== Mock 用户池 ======
const mockUsers = [
    { username: '林小夏', avatar: '#667eea' },
    { username: '陈默', avatar: '#f093fb' },
    { username: '苏晚晴', avatar: '#43e97b' },
    { username: '李安然', avatar: '#fa709a' },
    { username: '周亦舟', avatar: '#4facfe' },
    { username: '王思远', avatar: '#f6d365' }
]

// ====== Mock 数据池：多用户多天的情感日志 ======
// 每个用户生成近 30 天的部分日志（随机天数有记录）
const generateMockData = () => {
    const data = []
    let id = 1
    const titles = [
        '今天心情不错', '平静的一天', '有点焦虑', '工作中的小确幸',
        '和家人吵架了', '完成了一个大项目', '失眠了', '和朋友聚会',
        '考试压力', '自我反思', '阳光很好的一天', '感到孤独',
        '收到了好消息', '心情低落', '运动后很放松', '被肯定了'
    ]
    const contents = [
        '今天阳光很好，出门散步了一会儿，感觉整个人都被治愈了。',
        '工作上有一些不顺心的事情，但和同事沟通后好了很多。',
        '今天和家人因为一些小事起了争执，心里不太舒服，希望能尽快和好。',
        '完成了一个拖延很久的项目，成就感满满！',
        '昨晚失眠到很晚，今天精神不太好，需要调整一下作息。',
        '和老朋友聚了聚，聊了很多往事，很开心。',
        '马上要考试了，压力有点大，需要调整心态。',
        '今天做了一次深度的自我反思，对一些事情有了新的认识。',
        '今天被领导肯定了工作成果，很开心。',
        '一个人待着的时候感到有些孤独，希望有人能聊聊天。',
        '运动完感觉整个人都放松了，以后要坚持。',
        '收到了期待已久的好消息，今天是个值得纪念的日子。'
    ]

    mockUsers.forEach(user => {
        // 每个用户生成 8-15 条记录
        const count = 8 + Math.floor(Math.random() * 8)
        const usedDays = new Set()
        for (let i = 0; i < count; i++) {
            let dayOffset
            do {
                dayOffset = Math.floor(Math.random() * 30)
            } while (usedDays.has(dayOffset))
            usedDays.add(dayOffset)

            const date = new Date(2026, 7, 6 - dayOffset, 8 + Math.floor(Math.random() * 14), Math.floor(Math.random() * 60))
            const mood = 1 + Math.floor(Math.random() * 5)
            const tagCount = Math.floor(Math.random() * 3)
            const tags = []
            for (let j = 0; j < tagCount; j++) {
                const t = tagOptions[Math.floor(Math.random() * tagOptions.length)]
                if (!tags.includes(t)) tags.push(t)
            }
            data.push({
                id: id++,
                username: user.username,
                avatar: user.avatar,
                mood,
                title: titles[Math.floor(Math.random() * titles.length)],
                content: contents[Math.floor(Math.random() * contents.length)],
                tags,
                date: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
                time: `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`,
                createTime: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:00`
            })
        }
    })
    // 按时间倒序
    data.sort((a, b) => b.createTime.localeCompare(a.createTime))
    return data
}

// 持久化到内存（不污染 localStorage，刷新后保持一致）
let mockData = generateMockData()
let nextId = mockData.length + 1

// ====== 工具：获取当前登录用户名 ======
const getCurrentUsername = () => {
    try {
        const info = JSON.parse(localStorage.getItem('userInfo') || 'null')
        return info?.username || '林小夏' // 默认回退到第一个 mock 用户，方便预览
    } catch {
        return '林小夏'
    }
}

// ====== 用户端接口 ======

// 获取当前用户的情感日志列表
export const getMyEmotionList = async (params = {}) => {
    if (USE_MOCK) {
        await mockDelay()
        const username = getCurrentUsername()
        const { month = '', mood = '' } = params
        let filtered = mockData.filter(item => item.username === username)
        if (month) {
            filtered = filtered.filter(item => item.date.startsWith(month))
        }
        if (mood !== '' && mood !== null) {
            filtered = filtered.filter(item => item.mood === Number(mood))
        }
        filtered.sort((a, b) => b.createTime.localeCompare(a.createTime))
        return {
            data: {
                code: 200,
                msg: '获取成功',
                data: { list: filtered, total: filtered.length }
            }
        }
    }
    return request({ url: '/emotion/my-list', method: 'get', params })
}

// 获取当前用户的统计
export const getMyEmotionStats = async () => {
    if (USE_MOCK) {
        await mockDelay(300)
        const username = getCurrentUsername()
        const mine = mockData.filter(item => item.username === username)
        const now = new Date()
        const monthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
        const monthRecords = mine.filter(item => item.date.startsWith(monthStr))
        const avgMood = mine.length > 0
            ? (mine.reduce((s, d) => s + d.mood, 0) / mine.length).toFixed(1)
            : '-'
        // 连续记录天数（从最近一天往前数连续有记录的天数）
        const dates = [...new Set(mine.map(d => d.date))].sort().reverse()
        let streak = 0
        if (dates.length > 0) {
            const today = new Date(2026, 7, 6) // mock 基准时间
            let cursor = new Date(today)
            for (const d of dates) {
                const dStr = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`
                if (d === dStr) {
                    streak++
                    cursor.setDate(cursor.getDate() - 1)
                } else {
                    break
                }
            }
        }
        return {
            data: {
                code: 200,
                msg: '获取成功',
                data: {
                    totalDays: { value: mine.length, label: '累计记录' },
                    monthDays: { value: monthRecords.length, label: '本月记录' },
                    avgMood: { value: avgMood, label: '平均心情' },
                    streak: { value: streak, label: '连续天数' }
                }
            }
        }
    }
    return request({ url: '/emotion/my-stats', method: 'get' })
}

// 新增情感日志
export const addEmotion = async (data) => {
    if (USE_MOCK) {
        await mockDelay(300)
        const username = getCurrentUsername()
        const user = mockUsers.find(u => u.username === username) || mockUsers[0]
        const now = new Date()
        const newItem = {
            id: nextId++,
            username: user.username,
            avatar: user.avatar,
            mood: data.mood,
            title: data.title,
            content: data.content,
            tags: data.tags || [],
            date: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`,
            time: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
            createTime: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
        }
        mockData.unshift(newItem)
        return { data: { code: 200, msg: '保存成功', data: newItem } }
    }
    return request({ url: '/emotion', method: 'post', data })
}

// 更新情感日志
export const updateEmotion = async (id, data) => {
    if (USE_MOCK) {
        await mockDelay(300)
        const idx = mockData.findIndex(item => item.id === id)
        if (idx > -1) {
            mockData[idx] = { ...mockData[idx], ...data }
            return { data: { code: 200, msg: '更新成功', data: mockData[idx] } }
        }
        return { data: { code: 404, msg: '记录不存在' } }
    }
    return request({ url: `/emotion/${id}`, method: 'put', data })
}

// 删除情感日志
export const deleteEmotion = async (id) => {
    if (USE_MOCK) {
        await mockDelay(300)
        const idx = mockData.findIndex(item => item.id === id)
        if (idx > -1) {
            mockData.splice(idx, 1)
            return { data: { code: 200, msg: '删除成功', data: null } }
        }
        return { data: { code: 404, msg: '记录不存在' } }
    }
    return request({ url: `/emotion/${id}`, method: 'delete' })
}

// ====== 管理端接口 ======

// 获取所有用户的情感日志（分页 + 筛选）
export const getEmotionList = async (params = {}) => {
    if (USE_MOCK) {
        await mockDelay()
        const { page = 1, pageSize = 10, username = '', mood = '', date = '' } = params
        let filtered = [...mockData]
        if (username) {
            filtered = filtered.filter(item => item.username.includes(username))
        }
        if (mood !== '' && mood !== null) {
            filtered = filtered.filter(item => item.mood === Number(mood))
        }
        if (date) {
            filtered = filtered.filter(item => item.date === date)
        }
        filtered.sort((a, b) => b.createTime.localeCompare(a.createTime))
        const total = filtered.length
        const start = (page - 1) * pageSize
        const list = filtered.slice(start, start + pageSize)
        return {
            data: {
                code: 200,
                msg: '获取成功',
                data: { list, total }
            }
        }
    }
    return request({ url: '/emotion/list', method: 'get', params })
}

// 获取单条详情
export const getEmotionDetail = async (id) => {
    if (USE_MOCK) {
        await mockDelay(200)
        const item = mockData.find(d => d.id === id)
        return {
            data: { code: 200, msg: '获取成功', data: item || null }
        }
    }
    return request({ url: `/emotion/${id}`, method: 'get' })
}

// 管理端统计
export const getEmotionAdminStats = async () => {
    if (USE_MOCK) {
        await mockDelay()
        const today = new Date()
        const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
        const todayCount = mockData.filter(d => d.date === todayStr).length
        const totalUsers = new Set(mockData.map(d => d.username)).size
        const totalRecords = mockData.length
        const avgMood = mockData.length > 0
            ? (mockData.reduce((s, d) => s + d.mood, 0) / mockData.length).toFixed(1)
            : '-'
        return {
            data: {
                code: 200,
                msg: '获取成功',
                data: {
                    todayCount: { value: todayCount, label: '今日记录数' },
                    totalUsers: { value: totalUsers, label: '记录用户数' },
                    totalRecords: { value: totalRecords, label: '累计日志数' },
                    avgMood: { value: avgMood, label: '平均心情指数' }
                }
            }
        }
    }
    return request({ url: '/emotion/admin-stats', method: 'get' })
}

// ====== 元数据 ======
// 获取心情选项（供 UI 使用）
export const getMoodOptions = () => moodOptions

// 获取标签选项
export const getTagOptions = () => tagOptions
