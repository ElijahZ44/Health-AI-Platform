import request from '@/utils/request'

// 是否使用 mock 数据（开发阶段设为 true，后端完成后设为 false）
const USE_MOCK = true

// Mock 延迟函数
const mockDelay = (ms = 400) => new Promise(resolve => setTimeout(resolve, ms))

// ====== Mock 数据池 ======
const mockUsers = [
    { username: '林小夏', avatar: '#667eea' },
    { username: '陈默', avatar: '#f093fb' },
    { username: '苏晚晴', avatar: '#43e97b' },
    { username: '李安然', avatar: '#fa709a' },
    { username: '周亦舟', avatar: '#4facfe' },
    { username: '王思远', avatar: '#f6d365' },
    { username: '张子涵', avatar: '#9a60b4' },
    { username: '刘梓萱', avatar: '#fc8452' }
]

// 咨询主题分类
const topicList = [
    { id: 1, name: '情绪困扰' },
    { id: 2, name: '压力疏导' },
    { id: 3, name: '睡眠问题' },
    { id: 4, name: '人际关系' },
    { id: 5, name: '自我探索' },
    { id: 6, name: '心理知识' }
]

// 情绪标签
const emotionList = [
    { key: 'anxiety', name: '焦虑', color: '#ee6666' },
    { key: 'depression', name: '抑郁', color: '#9a60b4' },
    { key: 'anger', name: '愤怒', color: '#fc8452' },
    { key: 'calm', name: '平静', color: '#91cc75' },
    { key: 'joy', name: '愉悦', color: '#5470c6' }
]

// 生成完整的对话记录
const conversationTemplates = [
    {
        topicId: 1,
        topicName: '情绪困扰',
        emotion: 'anxiety',
        emotionLevel: 4,
        summary: '最近总是感觉心里很慌，工作压力让我喘不过气',
        aiSummary: '建议通过呼吸放松法和正念练习缓解焦虑情绪',
        messages: [
            { role: 'user', content: '最近总是感觉心里很慌，工作压力让我喘不过气，晚上也睡不好。', time: '2026-08-05 21:30:12' },
            { role: 'ai', content: '我能感受到你现在的焦虑。工作压力确实是现代人很常见的困扰。你愿意和我聊聊最近工作中具体让你感到压力的事情吗？', time: '2026-08-05 21:30:18' },
            { role: 'user', content: '主要是项目截止日期临近，但进度跟不上预期，领导又一直催。', time: '2026-08-05 21:31:02' },
            { role: 'ai', content: '理解你的处境。我们可以尝试两个方法：1) 把任务拆分成更小的可执行项，逐项完成；2) 每天 10 分钟深呼吸练习缓解焦虑。需要我详细指导呼吸放松法吗？', time: '2026-08-05 21:31:15' },
            { role: 'user', content: '好的，希望能试试。', time: '2026-08-05 21:32:00' },
            { role: 'ai', content: '很好。找一个安静的地方坐下，吸气 4 秒，屏息 7 秒，慢慢呼气 8 秒。重复 4 次。每天坚持，焦虑感会明显减轻。', time: '2026-08-05 21:32:20' }
        ]
    },
    {
        topicId: 2,
        topicName: '压力疏导',
        emotion: 'calm',
        emotionLevel: 2,
        summary: '想知道如何平衡工作和生活',
        aiSummary: '推荐时间管理四象限法，并建议设置明确的休息边界',
        messages: [
            { role: 'user', content: '想知道如何平衡工作和生活，感觉每天都很累。', time: '2026-08-05 19:15:00' },
            { role: 'ai', content: '工作生活平衡是很多人关心的话题。你目前的作息是怎样的？有固定的休息时间吗？', time: '2026-08-05 19:15:10' },
            { role: 'user', content: '基本没有，下班还在处理工作消息。', time: '2026-08-05 19:16:00' },
            { role: 'ai', content: '建议尝试"时间管理四象限法"：把任务按重要紧急程度分类，下班后只处理紧急事项。同时每天预留 1 小时给自己，做运动或阅读。', time: '2026-08-05 19:16:30' }
        ]
    },
    {
        topicId: 3,
        topicName: '睡眠问题',
        emotion: 'depression',
        emotionLevel: 3,
        summary: '最近失眠严重，凌晨三四点还睡不着',
        aiSummary: '建议改善睡眠卫生习惯，避免睡前使用电子设备',
        messages: [
            { role: 'user', content: '最近失眠严重，凌晨三四点还睡不着，第二天上班没精神。', time: '2026-08-04 23:45:00' },
            { role: 'ai', content: '失眠确实很折磨人。能告诉我你的睡前习惯吗？比如几点开始休息，会看手机吗？', time: '2026-08-04 23:45:20' },
            { role: 'user', content: '一般 11 点躺下，但会刷手机到很晚。', time: '2026-08-04 23:46:00' },
            { role: 'ai', content: '蓝光会抑制褪黑素分泌。建议睡前 1 小时远离电子设备，可以尝试听轻音乐或冥想。同时保持卧室凉爽、黑暗、安静。', time: '2026-08-04 23:46:30' }
        ]
    },
    {
        topicId: 4,
        topicName: '人际关系',
        emotion: 'anger',
        emotionLevel: 4,
        summary: '和同事发生了冲突，不知道怎么处理',
        aiSummary: '建议使用非暴力沟通方式表达感受，避免指责',
        messages: [
            { role: 'user', content: '今天和同事大吵了一架，明明是他的错，凭什么要我退让？', time: '2026-08-05 15:20:00' },
            { role: 'ai', content: '听到你的愤怒。能具体说说发生了什么吗？', time: '2026-08-05 15:20:15' },
            { role: 'user', content: '他把我的方案据为己有，还在会议上说是他做的。', time: '2026-08-05 15:21:00' },
            { role: 'ai', content: '这种感觉确实让人很难受。建议用"非暴力沟通"：客观描述事实+表达感受+说明需求。比如"方案被这样呈现我感到困扰，希望以后能提前沟通归属"。', time: '2026-08-05 15:21:30' }
        ]
    },
    {
        topicId: 5,
        topicName: '自我探索',
        emotion: 'joy',
        emotionLevel: 3,
        summary: '想了解自己的性格优势和职业方向',
        aiSummary: '建议通过性格测试和兴趣盘点探索自我',
        messages: [
            { role: 'user', content: '想了解自己的性格优势和适合的职业方向。', time: '2026-08-05 10:00:00' },
            { role: 'ai', content: '探索自我是非常有意义的旅程。你目前对哪些活动会感到投入和享受？', time: '2026-08-05 10:00:15' },
            { role: 'user', content: '喜欢和人交流，也喜欢写作和分析问题。', time: '2026-08-05 10:01:00' },
            { role: 'ai', content: '这些特质很棒。可以考虑心理咨询、内容创作、用户研究等方向。建议做一下 MBTI 或霍兰德职业兴趣测试，更系统地了解自己。', time: '2026-08-05 10:01:30' }
        ]
    },
    {
        topicId: 1,
        topicName: '情绪困扰',
        emotion: 'depression',
        emotionLevel: 5,
        summary: '感觉自己最近很消极，对什么都没兴趣',
        aiSummary: '关注抑郁情绪信号，建议增加社会支持和规律运动',
        messages: [
            { role: 'user', content: '感觉自己最近很消极，对什么都没兴趣，什么都不想做。', time: '2026-08-03 20:00:00' },
            { role: 'ai', content: '听到你的描述，我很关心你。这种状态持续多久了？', time: '2026-08-03 20:00:20' },
            { role: 'user', content: '大概两周了，工作也不想做。', time: '2026-08-03 20:01:00' },
            { role: 'ai', content: '如果持续两周以上的情绪低落，建议寻求专业心理咨询师帮助。同时可以尝试每天 30 分钟有氧运动，多晒太阳，与信任的朋友聊聊。需要我帮你推荐资源吗？', time: '2026-08-03 20:01:30' }
        ]
    },
    {
        topicId: 2,
        topicName: '压力疏导',
        emotion: 'anxiety',
        emotionLevel: 3,
        summary: '考试压力大，担心考不上理想的学校',
        aiSummary: '建议调整认知模式，专注于过程而非结果',
        messages: [
            { role: 'user', content: '考试压力大，担心考不上理想的学校，每天都很紧张。', time: '2026-08-02 22:00:00' },
            { role: 'ai', content: '考试焦虑很常见。你目前是怎么安排复习的？', time: '2026-08-02 22:00:15' },
            { role: 'user', content: '每天复习 12 小时，但还是觉得不够。', time: '2026-08-02 22:01:00' },
            { role: 'ai', content: '过度复习反而会降低效率。建议调整认知：专注于每天的复习过程，而不是结果。同时保证 7 小时睡眠，疲劳的大脑记忆效率会大幅下降。', time: '2026-08-02 22:01:30' }
        ]
    },
    {
        topicId: 6,
        topicName: '心理知识',
        emotion: 'calm',
        emotionLevel: 1,
        summary: '想了解心理咨询和治疗的区别',
        aiSummary: '解释了心理咨询与心理治疗的差异及适用场景',
        messages: [
            { role: 'user', content: '想了解心理咨询和心理治疗有什么区别？', time: '2026-08-01 14:00:00' },
            { role: 'ai', content: '这是个很好的问题。心理咨询主要针对发展性问题和情绪困扰，通常短期进行；心理治疗则针对心理障碍，如抑郁症、焦虑症等，周期较长且需要医疗资质。', time: '2026-08-01 14:00:20' },
            { role: 'user', content: '那我这种工作压力应该找哪种？', time: '2026-08-01 14:01:00' },
            { role: 'ai', content: '工作压力属于心理咨询的范畴。如果出现持续失眠、食欲改变、无法正常工作等症状超过两周，则建议寻求心理治疗。', time: '2026-08-01 14:01:30' }
        ]
    }
]

// 生成 Mock 记录列表
const generateMockList = (count = 28) => {
    const list = []
    for (let i = 0; i < count; i++) {
        const tpl = conversationTemplates[i % conversationTemplates.length]
        const user = mockUsers[i % mockUsers.length]
        const daysAgo = Math.floor(i / 3)
        const date = new Date(2026, 7, 6 - daysAgo, 9 + (i % 12), (i * 7) % 60, (i * 13) % 60)
        const duration = 180 + (i * 37) % 600 // 3-13 分钟
        list.push({
            id: i + 1,
            username: user.username,
            avatar: user.avatar,
            topicId: tpl.topicId,
            topicName: tpl.topicName,
            summary: tpl.summary,
            aiSummary: tpl.aiSummary,
            emotion: tpl.emotion,
            emotionLevel: tpl.emotionLevel,
            rounds: tpl.messages.length,
            duration,
            durationText: `${Math.floor(duration / 60)}分${duration % 60}秒`,
            createTime: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`,
            messages: tpl.messages
        })
    }
    return list
}

const mockList = generateMockList(28)

// ====== 对外接口 ======

// 获取咨询记录列表
export const getConsultationList = async (params = {}) => {
    if (USE_MOCK) {
        await mockDelay()
        const { page = 1, pageSize = 10, username = '', emotion = '', topicId = '' } = params
        let filtered = [...mockList]
        if (username) {
            filtered = filtered.filter(item => item.username.includes(username))
        }
        if (emotion) {
            filtered = filtered.filter(item => item.emotion === emotion)
        }
        if (topicId !== '' && topicId !== null) {
            filtered = filtered.filter(item => item.topicId === Number(topicId))
        }
        // 按时间倒序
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
    return request({ url: '/consultation/list', method: 'get', params })
}

// 获取咨询记录详情
export const getConsultationDetail = async (id) => {
    if (USE_MOCK) {
        await mockDelay(200)
        const item = mockList.find(c => c.id === id)
        return {
            data: {
                code: 200,
                msg: '获取成功',
                data: item || null
            }
        }
    }
    return request({ url: `/consultation/${id}`, method: 'get' })
}

// 删除咨询记录
export const deleteConsultation = async (id) => {
    if (USE_MOCK) {
        await mockDelay(200)
        const idx = mockList.findIndex(c => c.id === id)
        if (idx > -1) mockList.splice(idx, 1)
        return {
            data: { code: 200, msg: '删除成功', data: null }
        }
    }
    return request({ url: `/consultation/${id}`, method: 'delete' })
}

// 获取咨询统计（顶部卡片）
export const getConsultationStats = async () => {
    if (USE_MOCK) {
        await mockDelay()
        const today = mockList.filter(c => c.createTime.startsWith('2026-08-06'))
        const anxietyCount = mockList.filter(c => c.emotion === 'anxiety').length
        return {
            data: {
                code: 200,
                msg: '获取成功',
                data: {
                    todayCount: { value: today.length, label: '今日咨询数' },
                    totalUsers: { value: new Set(mockList.map(c => c.username)).size, label: '咨询用户数' },
                    avgDuration: {
                        value: Math.round(mockList.reduce((s, c) => s + c.duration, 0) / mockList.length / 60),
                        label: '平均时长(分钟)'
                    },
                    anxietyRate: {
                        value: Math.round((anxietyCount / mockList.length) * 100),
                        label: '焦虑情绪占比(%)'
                    }
                }
            }
        }
    }
    return request({ url: '/consultation/stats', method: 'get' })
}

// 获取主题列表（供搜索下拉使用）
export const getTopicList = async () => {
    if (USE_MOCK) {
        await mockDelay(100)
        return {
            data: { code: 200, msg: '获取成功', data: topicList }
        }
    }
    return request({ url: '/consultation/topics', method: 'get' })
}

// 获取情绪列表（供前端展示使用）
export const getEmotionList = () => emotionList
