import { createRouter, createWebHistory } from 'vue-router'
import BackendLayout from '@/components/BackendLayout.vue'
import UserLayout from '@/components/UserLayout.vue'
import Auth from '@/components/auth.vue'
import { useUserStore } from '@/stores/user'

// 白名单：不需要鉴权的路由
const whiteList = ['/auth/login', '/auth/register']

//路由配置
const routes = [
    {
        path: '/',
        redirect: () => {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || 'null')
            if (userInfo && userInfo.role === 'admin') {
                return '/back/dashboard'
            }
            return '/user/home'
        }
    },
    {
        path: '/auth',
        component: Auth,
        meta: {
            requiresAuth: false
        },
        children: [
            {
                path: '',
                redirect: '/auth/login'
            },
            {
                path: 'login',
                component: () => import('@/views/login.vue'),
                meta: {
                    title: '登录',
                    requiresAuth: false
                }
            },
            {
                path: 'register',
                component: () => import('@/views/register.vue'),
                meta: {
                    title: '注册',
                    requiresAuth: false
                }
            }
        ]
    },
    {
        path: '/back',
        component: BackendLayout,
        meta: {
            requiresAuth: true,
            role: 'admin'
        },
        children: [
            {
                path: 'dashboard',
                component: () => import('@/views/dashboard.vue'),
                meta: {
                    title: '数据分析',
                    icon: 'PieChart',
                    requiresAuth: true,
                    role: 'admin'
                }
            },
            {
                path: 'knowledge',
                component: () => import('@/views/knowledge.vue'),
                meta: {
                    title: '知识库管理',
                    icon: 'ChatLineSquare',
                    requiresAuth: true,
                    role: 'admin'
                }
            },
            {
                path: 'consulations',
                component: () => import('@/views/consulations.vue'), 
                meta: {
                    title: '咨询记录',
                    icon: 'Message',
                    requiresAuth: true,
                    role: 'admin'
                }
            },
            {
                path: 'emotional',
                component: () => import('@/views/emotional.vue'),
                meta: {
                    title: '情感日志',
                    icon: 'Document',
                    requiresAuth: true,
                    role: 'admin'
                }
            },
            {
                path: 'profile',
                component: () => import('@/views/profile.vue'),
                meta: {
                    title: '个人中心',
                    requiresAuth: true,
                    role: 'admin'
                }
            }
        ] 
    },
    {
        path: '/user',
        component: UserLayout,
        meta: {
            requiresAuth: true,
            role: 'user'
        },
        children: [
            {
                path: 'home',
                component: () => import('@/views/user/Home.vue'),
                meta: {
                    title: '首页',
                    icon: 'HomeFilled',
                    requiresAuth: true,
                    role: 'user'
                }
            },
            {
                path: 'ai-assistant',
                component: () => import('@/views/user/AIAssistant.vue'),
                meta: {
                    title: 'AI 助手',
                    icon: 'ChatDotRound',
                    requiresAuth: true,
                    role: 'user'
                }
            },
            {
                path: 'knowledge',
                component: () => import('@/views/user/Knowledge.vue'),
                meta: {
                    title: '知识库',
                    icon: 'Reading',
                    requiresAuth: true,
                    role: 'user'
                }
            },
            {
                path: 'emotional',
                component: () => import('@/views/user/Emotional.vue'),
                meta: {
                    title: '情感日志',
                    icon: 'MagicStick',
                    requiresAuth: true,
                    role: 'user'
                }
            },
            {
                path: 'profile',
                component: () => import('@/views/user/Profile.vue'),
                meta: {
                    title: '个人中心',
                    icon: 'User',
                    requiresAuth: true,
                    role: 'user'
                }
            }
        ]
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

// 全局前置守卫
router.beforeEach((to, from, next) => {
    const userStore = useUserStore()
    const token = localStorage.getItem('token')
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || 'null')
    
    // 需要鉴权的路由
    if (to.meta.requiresAuth !== false) {
        if (!token) {
            // 没有 token，跳转到登录页
            next({ path: '/auth/login', query: { redirect: to.fullPath } })
        } else if (to.meta.role && userInfo?.role !== to.meta.role) {
            // 角色不匹配
            if (userInfo?.role === 'admin') {
                next('/back/dashboard')
            } else {
                next('/user/home')
            }
        } else {
            // 有权限，允许访问
            next()
        }
    } else {
        // 不需要鉴权的路由（登录/注册）
        if (token && (to.path === '/auth/login' || to.path === '/auth/register')) {
            // 已登录用户访问登录/注册页，跳转到首页
            if (userInfo?.role === 'admin') {
                next('/back/dashboard')
            } else {
                next('/user/home')
            }
        } else {
            next()
        }
    }
})

// 全局后置钩子
router.afterEach((to) => {
    if (to.meta.title) {
        document.title = to.meta.title + ' - 心理健康助手'
    }
})

export default router