import request from '@/utils/request'

const USE_MOCK = true
const mockDelay = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms))

const CATEGORIES = [
    { id: 1, name: '心理健康基础' },
    { id: 2, name: '情绪管理' },
    { id: 3, name: '人际关系' },
    { id: 4, name: '压力缓解' }
]

const generateMockArticles = () => {
    const categories = CATEGORIES.map(c => c.name)
    const statuses = [
        { label: '已发布', value: 'published' },
        { label: '草稿', value: 'draft' },
        { label: '已下架', value: 'offline' }
    ]
    const titles = [
        '如何缓解日常焦虑',
        '抑郁症的早期症状识别',
        '正念冥想入门指南',
        '改善睡眠质量的10个方法',
        '情绪调节的心理学技巧',
        '建立健康的人际关系',
        '自我接纳的重要性',
        '压力管理实用技巧',
        '认知行为疗法简介',
        '如何应对社交焦虑',
        '提高自信心的有效方法',
        '心理创伤的康复过程',
        '积极心理学的应用',
        '情绪智力的培养',
        '心理健康与生活方式',
        '如何帮助身边的抑郁患者',
        '儿童心理健康的关注',
        '职场心理健康维护',
        '冥想与身心健康',
        '感恩练习的科学依据'
    ]
    
    const covers = [
        'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?w=200&h=120&fit=crop',
        'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=200&h=120&fit=crop',
        'https://images.unsplash.com/photo-154402799375-6f9c0195d352?w=200&h=120&fit=crop',
        'https://images.unsplash.com/photo-1551269901-5c5e14c25df7?w=200&h=120&fit=crop',
        'https://images.unsplash.com/photo-1506126613408-4e0e0d8ce001?w=200&h=120&fit=crop'
    ]
    
    const articles = []
    for (let i = 1; i <= 25; i++) {
        const categoryIndex = Math.floor(Math.random() * categories.length)
        const statusIndex = Math.floor(Math.random() * statuses.length)
        articles.push({
            id: i,
            title: titles[i - 1] || `文章标题 ${i}`,
            categoryId: categoryIndex + 1,
            categoryName: categories[categoryIndex],
            status: statuses[statusIndex].value,
            statusName: statuses[statusIndex].label,
            author: '心理专家' + ((i % 5) + 1),
            viewCount: Math.floor(Math.random() * 1000) + 50,
            cover: covers[i % covers.length],
            summary: '这是一篇关于心理健康的文章摘要，包含了实用的心理调节技巧和建议。',
            createTime: `2024-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')} 10:30:00`
        })
    }
    return articles
}

let mockArticles = generateMockArticles()

export const getArticleList = async (params) => {
    if (USE_MOCK) {
        await mockDelay()
        const { page = 1, pageSize = 10, title = '', categoryId, status } = params
        
        let filtered = [...mockArticles]
        if (title) {
            filtered = filtered.filter(a => a.title.includes(title))
        }
        if (categoryId) {
            filtered = filtered.filter(a => a.categoryId === Number(categoryId))
        }
        if (status) {
            filtered = filtered.filter(a => a.status === status)
        }
        
        const total = filtered.length
        const start = (page - 1) * pageSize
        const list = filtered.slice(start, start + pageSize)
        
        return {
            data: {
                code: 200,
                msg: '获取成功',
                data: { list, total, page, pageSize }
            }
        }
    }
    return request({ url: '/article/list', method: 'get', params })
}

export const getArticleDetail = async (id) => {
    if (USE_MOCK) {
        await mockDelay()
        const article = mockArticles.find(a => a.id === id)
        return { data: { code: 200, msg: '获取成功', data: article } }
    }
    return request({ url: `/article/${id}`, method: 'get' })
}

export const addArticle = async (data) => {
    if (USE_MOCK) {
        await mockDelay()
        const newId = mockArticles.length + 1
        const category = CATEGORIES.find(c => c.id === Number(data.categoryId))
        const newArticle = {
            id: newId,
            ...data,
            categoryId: Number(data.categoryId),
            categoryName: category?.name || '未分类',
            status: data.status || 'draft',
            statusName: data.status === 'published' ? '已发布' : '草稿',
            author: '当前用户',
            viewCount: 0,
            createTime: new Date().toLocaleString('zh-CN')
        }
        mockArticles.unshift(newArticle)
        return { data: { code: 200, msg: '新增成功', data: null } }
    }
    return request({ url: '/article', method: 'post', data })
}

export const updateArticle = async (id, data) => {
    if (USE_MOCK) {
        await mockDelay()
        const index = mockArticles.findIndex(a => a.id === id)
        if (index !== -1) {
            mockArticles[index] = { ...mockArticles[index], ...data }
            const category = CATEGORIES.find(c => c.id === Number(data.categoryId))
            if (category) {
                mockArticles[index].categoryName = category.name
            }
            mockArticles[index].statusName = data.status === 'published' ? '已发布' : data.status === 'draft' ? '草稿' : '已下架'
        }
        return { data: { code: 200, msg: '更新成功', data: null } }
    }
    return request({ url: `/article/${id}`, method: 'put', data })
}

export const deleteArticle = async (id) => {
    if (USE_MOCK) {
        await mockDelay()
        mockArticles = mockArticles.filter(a => a.id !== id)
        return { data: { code: 200, msg: '删除成功', data: null } }
    }
    return request({ url: `/article/${id}`, method: 'delete' })
}

export const getCategoryList = async () => {
    if (USE_MOCK) {
        await mockDelay()
        return { data: { code: 200, msg: '获取成功', data: CATEGORIES } }
    }
    return request({ url: '/category/list', method: 'get' })
}

export const uploadCover = async (file) => {
    if (USE_MOCK) {
        await mockDelay()
        return {
            data: {
                code: 200,
                msg: '上传成功',
                data: { url: URL.createObjectURL(file) }
            }
        }
    }
    const formData = new FormData()
    formData.append('file', file)
    return request({
        url: '/upload/cover',
        method: 'post',
        data: formData,
        headers: { 'Content-Type': 'multipart/form-data' }
    })
}