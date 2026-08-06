import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '@/router'

//创建axios实例
const service = axios.create({
    baseURL: '/api',//基础URL,请求前缀
    timeout: 5000,//超时时间
})

//请求拦截器
service.interceptors.request.use(
    config => {
        //在发送请求之前做些什么
        //例如添加token等
        const token = localStorage.getItem('token')
        if (token) {
            config.headers['token'] = token
        }
        return config
    },
    //请求失败时做些什么
    error => {
        return Promise.reject(error)
    }
)

//响应拦截器
service.interceptors.response.use(
    response => {
        //对响应数据做点什么
        const { data } = response   
        //处理业务状态码
        if (data.code !== undefined && data.code !== 200) {
            if (data.code === 401) {
                //未授权，跳转登录页
                localStorage.removeItem('token')
                ElMessage.error('登录已过期，请重新登录')
                router.push('/auth/login')
            } else {
                ElMessage.error(data.msg || '请求失败')
            }
            return Promise.reject(data)
        }
        return response
    },
    error => {
        //对响应错误做点什么
        if (error.response) {
            const { status } = error.response
            if (status === 401) {
                localStorage.removeItem('token')
                ElMessage.error('登录已过期，请重新登录')
                router.push('/auth/login')
            } else if (status === 500) {
                ElMessage.error('服务器错误，请稍后重试')
            } else {
                ElMessage.error(error.message || '网络错误')
            }
        } else {
            ElMessage.error('网络连接异常，请检查网络')
        }
        return Promise.reject(error)
    }
)

export default service