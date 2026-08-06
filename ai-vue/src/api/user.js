import request from '@/utils/request'

// 是否使用 mock 数据（开发阶段设为 true，后端完成后设为 false）
const USE_MOCK = true

// Mock 延迟函数
const mockDelay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms))

// 用户登录
export const login = async (data) => {
    if (USE_MOCK) {
        await mockDelay()
        // 模拟登录成功
        const mockUsers = {
            'admin': { password: '123456', role: 'admin', username: 'admin', email: 'admin@example.com' },
            'user': { password: '123456', role: 'user', username: 'user', email: 'user@example.com' },
            'test': { password: '123456', role: 'user', username: 'test', email: 'test@example.com' }
        }
        
        const user = mockUsers[data.username]
        if (user && user.password === data.password) {
            return {
                data: {
                    code: 200,
                    msg: '登录成功',
                    data: {
                        token: 'mock-token-' + Date.now(),
                        user: {
                            id: user.role === 'admin' ? 1 : 2,
                            username: user.username,
                            email: user.email,
                            role: user.role
                        }
                    }
                }
            }
        } else {
            return {
                data: {
                    code: 401,
                    msg: '用户名或密码错误'
                }
            }
        }
    }
    return request({
        url: '/user/login',
        method: 'post',
        data
    })
}

// 用户注册
export const register = async (data) => {
    if (USE_MOCK) {
        await mockDelay()
        // 模拟注册成功
        return {
            data: {
                code: 200,
                msg: '注册成功',
                data: null
            }
        }
    }
    return request({
        url: '/user/register',
        method: 'post',
        data
    })
}

// 获取用户信息
export const getUserInfo = async () => {
    if (USE_MOCK) {
        await mockDelay()
        return {
            data: {
                code: 200,
                msg: '获取成功',
                data: {
                    id: 1,
                    username: 'admin',
                    email: 'admin@example.com',
                    role: 'admin'
                }
            }
        }
    }
    return request({
        url: '/user/info',
        method: 'get'
    })
}

// 用户登出
export const logout = async () => {
    if (USE_MOCK) {
        await mockDelay()
        return {
            data: {
                code: 200,
                msg: '登出成功',
                data: null
            }
        }
    }
    return request({
        url: '/user/logout',
        method: 'post'
    })
}

// 修改密码
export const changePassword = async (data) => {
    if (USE_MOCK) {
        await mockDelay()
        // 模拟旧密码校验
        if (data.oldPassword !== '123456') {
            return { data: { code: 400, msg: '当前密码不正确' } }
        }
        return {
            data: {
                code: 200,
                msg: '密码修改成功',
                data: null
            }
        }
    }
    return request({
        url: '/user/password',
        method: 'put',
        data
    })
}

// 更新用户基本信息
export const updateUserInfo = async (data) => {
    if (USE_MOCK) {
        await mockDelay()
        return {
            data: {
                code: 200,
                msg: '更新成功',
                data: { ...data }
            }
        }
    }
    return request({
        url: '/user/info',
        method: 'put',
        data
    })
}

