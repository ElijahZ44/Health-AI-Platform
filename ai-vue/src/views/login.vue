<template>
    <div class="login-form">
        <h2 class="form-title">欢迎登录</h2>
        <p class="form-subtitle">登录您的账号继续使用</p>
        
        <el-form ref="formRef" :model="form" :rules="rules" class="form">
            <el-form-item prop="username">
                <el-input 
                    v-model="form.username" 
                    placeholder="请输入用户名" 
                    :prefix-icon="User"
                    size="large"
                />
            </el-form-item>
            
            <el-form-item prop="password">
                <el-input 
                    v-model="form.password" 
                    type="password" 
                    placeholder="请输入密码" 
                    :prefix-icon="Lock"
                    show-password
                    size="large"
                    @keyup.enter="handleLogin"
                />
            </el-form-item>
            
            <el-form-item>
                <div class="form-options">
                    <el-checkbox v-model="form.remember">记住我</el-checkbox>
                    <a href="#" class="forgot-link" @click.prevent="handleForgotPassword">忘记密码？</a>
                </div>
            </el-form-item>
            
            <el-form-item>
                <el-button 
                    type="primary" 
                    class="login-btn" 
                    :loading="loading"
                    size="large"
                    @click="handleLogin"
                >
                    {{ loading ? '登录中...' : '登录' }}
                </el-button>
            </el-form-item>
        </el-form>
        
        <div class="form-footer">
            <span>还没有账号？</span>
            <router-link to="/auth/register" class="register-link">立即注册</router-link>
        </div>
    </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const formRef = ref(null)
const loading = ref(false)

const form = reactive({
    username: '',
    password: '',
    remember: false
})

const rules = {
    username: [
        { required: true, message: '请输入用户名', trigger: 'blur' },
        { min: 3, max: 20, message: '用户名长度为 3-20 个字符', trigger: 'blur' }
    ],
    password: [
        { required: true, message: '请输入密码', trigger: 'blur' },
        { min: 6, max: 20, message: '密码长度为 6-20 个字符', trigger: 'blur' }
    ]
}

const handleLogin = async () => {
    try {
        // 表单验证
        await formRef.value.validate()
        loading.value = true
        
        // 调用登录接口
        const resData = await userStore.login({
            username: form.username,
            password: form.password
        })
        
        ElMessage.success('登录成功')
        
        // 如果勾选了记住我，保存登录状态标志
        if (form.remember) {
            localStorage.setItem('remember', 'true')
        }
        
        // 根据角色跳转到不同首页
        const redirectPath = route.query.redirect
        if (redirectPath) {
            router.push(redirectPath)
        } else if (resData.user?.role === 'admin') {
            router.push('/back/dashboard')
        } else {
            router.push('/user/home')
        }
    } catch (error) {
        // 错误处理已在请求拦截器中处理
        console.error('登录失败', error)
    } finally {
        loading.value = false
    }
}

const handleForgotPassword = () => {
    ElMessage.info('请联系管理员重置密码')
}
</script>

<style scoped>
.login-form {
    width: 100%;
}

.form-title {
    font-size: 28px;
    font-weight: 600;
    color: #303133;
    margin: 0 0 8px;
}

.form-subtitle {
    font-size: 14px;
    color: #909399;
    margin: 0 0 40px;
}

.form {
    width: 100%;
}

.form-options {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.forgot-link {
    color: #409eff;
    text-decoration: none;
    font-size: 14px;
}

.forgot-link:hover {
    text-decoration: underline;
}

.login-btn {
    width: 100%;
    height: 44px;
    font-size: 16px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border: none;
}

.login-btn:hover {
    opacity: 0.9;
}

.form-footer {
    text-align: center;
    margin-top: 24px;
    font-size: 14px;
    color: #909399;
}

.register-link {
    color: #409eff;
    text-decoration: none;
    margin-left: 4px;
}

.register-link:hover {
    text-decoration: underline;
}

:deep(.el-input__wrapper) {
    padding: 4px 12px;
}
</style>