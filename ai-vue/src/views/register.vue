<template>
    <div class="register-form">
        <h2 class="form-title">创建账号</h2>
        <p class="form-subtitle">注册新账号开始使用</p>
        
        <el-form ref="formRef" :model="form" :rules="rules" class="form">
            <el-form-item prop="username">
                <el-input 
                    v-model="form.username" 
                    placeholder="请输入用户名" 
                    :prefix-icon="User"
                    size="large"
                />
            </el-form-item>
            
            <el-form-item prop="email">
                <el-input 
                    v-model="form.email" 
                    placeholder="请输入邮箱" 
                    :prefix-icon="Message"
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
                />
            </el-form-item>
            
            <el-form-item prop="confirmPassword">
                <el-input 
                    v-model="form.confirmPassword" 
                    type="password" 
                    placeholder="请确认密码" 
                    :prefix-icon="Lock"
                    show-password
                    size="large"
                    @keyup.enter="handleRegister"
                />
            </el-form-item>
            
            <el-form-item>
                <el-button 
                    type="primary" 
                    class="register-btn" 
                    :loading="loading"
                    size="large"
                    @click="handleRegister"
                >
                    {{ loading ? '注册中...' : '注册' }}
                </el-button>
            </el-form-item>
        </el-form>
        
        <div class="form-footer">
            <span>已有账号？</span>
            <router-link to="/auth/login" class="login-link">立即登录</router-link>
        </div>
    </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock, Message } from '@element-plus/icons-vue'
import { register } from '@/api/user'

const router = useRouter()
const formRef = ref(null)
const loading = ref(false)

const form = reactive({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
})

const validateConfirmPassword = (rule, value, callback) => {
    if (value !== form.password) {
        callback(new Error('两次输入的密码不一致'))
    } else {
        callback()
    }
}

const rules = {
    username: [
        { required: true, message: '请输入用户名', trigger: 'blur' },
        { min: 3, max: 20, message: '用户名长度为 3-20 个字符', trigger: 'blur' }
    ],
    email: [
        { required: true, message: '请输入邮箱', trigger: 'blur' },
        { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
    ],
    password: [
        { required: true, message: '请输入密码', trigger: 'blur' },
        { min: 6, max: 20, message: '密码长度为 6-20 个字符', trigger: 'blur' }
    ],
    confirmPassword: [
        { required: true, message: '请确认密码', trigger: 'blur' },
        { validator: validateConfirmPassword, trigger: 'blur' }
    ]
}

const handleRegister = async () => {
    try {
        // 表单验证
        await formRef.value.validate()
        loading.value = true
        
        // 调用注册接口
        await register({
            username: form.username,
            email: form.email,
            password: form.password
        })
        
        ElMessage.success('注册成功，请登录')
        // 注册成功后跳转到登录页
        router.push('/auth/login')
    } catch (error) {
        // 错误处理已在请求拦截器中处理
        console.error('注册失败', error)
    } finally {
        loading.value = false
    }
}
</script>

<style scoped>
.register-form {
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
    margin: 0 0 32px;
}

.form {
    width: 100%;
}

.register-btn {
    width: 100%;
    height: 44px;
    font-size: 16px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border: none;
}

.register-btn:hover {
    opacity: 0.9;
}

.form-footer {
    text-align: center;
    margin-top: 24px;
    font-size: 14px;
    color: #909399;
}

.login-link {
    color: #409eff;
    text-decoration: none;
    margin-left: 4px;
}

.login-link:hover {
    text-decoration: underline;
}

:deep(.el-input__wrapper) {
    padding: 4px 12px;
}
</style>