import { createRouter, createWebHistory } from 'vue-router'
import BackendLayout from '@/components/BackendLayout.vue'

//路由配置
const routes = [
    {
        path: '/',
        redirect: '/back/dashboard'
    },
    {
        path: '/back',
        component: BackendLayout,
        children: [
            {
                path: 'dashboard',
                component: () => import('@/views/dashboard.vue'),
                meta: {
                    title: '数据分析',
                    icon: 'PieChart'
                }
            },
            {
                path: 'knowledge',
                component: () => import('@/views/knowledge.vue'),
                meta: {
                    title: '知识库',
                    icon: 'ChatLineSquare'
                }
            },
            {
                path: 'consulations',
                component: () => import('@/views/consulations.vue'), 
                meta: {
                    title: '咨询记录',
                    icon: 'Message'
                }
            },
            {
                path: 'emotional',
                component: () => import('@/views/emotional.vue'),
                meta: {
                    title: '情感日志',
                    icon: 'User'
                }
            }
        ] 
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

export default router
