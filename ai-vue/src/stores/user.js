import { defineStore } from 'pinia'
import { ref } from 'vue'
import { login as loginApi, getUserInfo, logout as logoutApi } from '@/api/user'

export const useUserStore = defineStore('user', () => {
    // token
    const token = ref(localStorage.getItem('token') || '')
    // 用户信息
    const userInfo = ref(null)

    // 是否登录
    const isLoggedIn = () => {
        return !!token.value
    }

    // 登录
    const login = async (data) => {
        const res = await loginApi(data)
        const { data: resData } = res.data
        // 保存 token
        token.value = resData.token
        localStorage.setItem('token', resData.token)
        // 保存用户信息
        if (resData.user) {
            userInfo.value = resData.user
            localStorage.setItem('userInfo', JSON.stringify(resData.user))
        }
        return resData
    }

    // 获取用户信息
    const getUserInfoAction = async () => {
        try {
            const res = await getUserInfo()
            const { data: resData } = res.data
            userInfo.value = resData
            return resData
        } catch (error) {
            // 如果获取用户信息失败，清除 token
            logoutAction()
            throw error
        }
    }

    // 登出
    const logoutAction = async () => {
        try {
            await logoutApi()
        } catch (error) {
            // 忽略错误，继续执行清除操作
        }
        // 清除本地状态
        token.value = ''
        userInfo.value = null
        localStorage.removeItem('token')
        localStorage.removeItem('userInfo')
    }

    // 设置用户信息
    const setUserInfo = (info) => {
        userInfo.value = info
        localStorage.setItem('userInfo', JSON.stringify(info))
    }

    // 从本地存储恢复用户信息
    const restoreUserInfo = () => {
        const saved = localStorage.getItem('userInfo')
        if (saved) {
            try {
                userInfo.value = JSON.parse(saved)
            } catch (e) {
                console.error('恢复用户信息失败', e)
            }
        }
    }

    return {
        token,
        userInfo,
        isLoggedIn,
        login,
        getUserInfoAction,
        logoutAction,
        setUserInfo,
        restoreUserInfo
    }
})