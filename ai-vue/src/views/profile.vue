<template>
    <div class="admin-profile" v-loading="loading">
        <el-row :gutter="20">
            <el-col :span="8">
                <div class="profile-card">
                    <div class="avatar-section">
                        <el-avatar :size="100" :style="{ background: 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)' }">
                            <el-icon :size="40"><UserFilled /></el-icon>
                        </el-avatar>
                        <h2>{{ userStore.userInfo?.username || '管理员' }}</h2>
                        <p class="user-email">{{ userStore.userInfo?.email || 'admin@example.com' }}</p>
                        <el-tag type="danger" effect="dark">系统管理员</el-tag>
                    </div>
                    
                    <div class="profile-stats">
                        <div class="stat-item">
                            <div class="stat-value">{{ stats.articleCount }}</div>
                            <div class="stat-label">文章数</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-value">{{ stats.userCount }}</div>
                            <div class="stat-label">平台用户</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-value">{{ stats.consultCount }}</div>
                            <div class="stat-label">咨询记录</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-value">{{ stats.emotionCount }}</div>
                            <div class="stat-label">情感日志</div>
                        </div>
                    </div>
                </div>
                
                <div class="menu-card">
                    <h4>管理入口</h4>
                    <div class="menu-item" @click="goTo('/back/dashboard')">
                        <el-icon><PieChart /></el-icon>
                        <span>数据分析</span>
                    </div>
                    <div class="menu-item" @click="goTo('/back/knowledge')">
                        <el-icon><ChatLineSquare /></el-icon>
                        <span>知识库管理</span>
                    </div>
                    <div class="menu-item" @click="goTo('/back/consulations')">
                        <el-icon><Message /></el-icon>
                        <span>咨询记录</span>
                    </div>
                    <div class="menu-item" @click="goTo('/back/emotional')">
                        <el-icon><Document /></el-icon>
                        <span>情感日志</span>
                    </div>
                </div>

                <div class="info-card">
                    <h4>账号信息</h4>
                    <div class="info-row">
                        <span class="info-label">注册日期</span>
                        <span class="info-value">{{ stats.joinDate || '-' }}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">最近登录</span>
                        <span class="info-value">{{ stats.lastLoginAt || '-' }}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">账号状态</span>
                        <el-tag type="success" size="small">正常</el-tag>
                    </div>
                </div>
            </el-col>
            
            <el-col :span="16">
                <div class="settings-card">
                    <el-tabs v-model="activeTab">
                        <el-tab-pane label="基本信息" name="info">
                            <el-form :model="infoForm" label-width="100px" class="info-form">
                                <el-form-item label="用户名">
                                    <el-input v-model="infoForm.username" disabled />
                                </el-form-item>
                                <el-form-item label="邮箱">
                                    <el-input v-model="infoForm.email" />
                                </el-form-item>
                                <el-form-item label="昵称">
                                    <el-input v-model="infoForm.nickname" placeholder="请输入昵称" />
                                </el-form-item>
                                <el-form-item>
                                    <el-button type="primary" :loading="savingInfo" @click="handleSaveInfo">保存修改</el-button>
                                </el-form-item>
                            </el-form>
                        </el-tab-pane>
                        
                        <el-tab-pane label="修改密码" name="password">
                            <el-form :model="passwordForm" :rules="passwordRules" ref="passwordFormRef" label-width="100px" class="password-form">
                                <el-form-item label="当前密码" prop="oldPassword">
                                    <el-input v-model="passwordForm.oldPassword" type="password" show-password placeholder="请输入当前密码" />
                                </el-form-item>
                                <el-form-item label="新密码" prop="newPassword">
                                    <el-input v-model="passwordForm.newPassword" type="password" show-password placeholder="请输入新密码" />
                                </el-form-item>
                                <el-form-item label="确认密码" prop="confirmPassword">
                                    <el-input v-model="passwordForm.confirmPassword" type="password" show-password placeholder="请再次输入新密码" />
                                </el-form-item>
                                <el-form-item>
                                    <el-button type="primary" :loading="changingPassword" @click="handleChangePassword">修改密码</el-button>
                                    <el-button @click="resetPasswordForm">重置</el-button>
                                </el-form-item>
                            </el-form>
                        </el-tab-pane>
                    </el-tabs>
                </div>
            </el-col>
        </el-row>
    </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
    UserFilled, PieChart, ChatLineSquare, Message, Document
} from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { updateUserInfo, changePassword } from '@/api/user'
import { getAdminStats } from '@/api/profile'

const userStore = useUserStore()
const router = useRouter()

const loading = ref(false)
const savingInfo = ref(false)
const changingPassword = ref(false)
const activeTab = ref('info')
const passwordFormRef = ref(null)

const stats = reactive({
    articleCount: 0,
    userCount: 0,
    consultCount: 0,
    emotionCount: 0,
    joinDate: '',
    lastLoginAt: ''
})

const infoForm = reactive({
    username: userStore.userInfo?.username || '',
    email: userStore.userInfo?.email || '',
    nickname: userStore.userInfo?.nickname || ''
})

const passwordForm = reactive({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
})

const passwordRules = {
    oldPassword: [{ required: true, message: '请输入当前密码', trigger: 'blur' }],
    newPassword: [
        { required: true, message: '请输入新密码', trigger: 'blur' },
        { min: 6, max: 20, message: '密码长度为 6-20 位', trigger: 'blur' }
    ],
    confirmPassword: [
        { required: true, message: '请确认新密码', trigger: 'blur' },
        {
            validator: (rule, value, callback) => {
                if (value !== passwordForm.newPassword) {
                    callback(new Error('两次输入的密码不一致'))
                } else {
                    callback()
                }
            },
            trigger: 'blur'
        }
    ]
}

const goTo = (path) => {
    router.push(path)
}

const handleSaveInfo = async () => {
    savingInfo.value = true
    try {
        const { data } = await updateUserInfo({
            nickname: infoForm.nickname,
            email: infoForm.email
        })
        if (data.code === 200) {
            userStore.setUserInfo({
                ...userStore.userInfo,
                nickname: infoForm.nickname,
                email: infoForm.email
            })
            ElMessage.success('保存成功')
        } else {
            ElMessage.error(data.msg || '保存失败')
        }
    } catch (e) {
        ElMessage.error('网络错误，保存失败')
    } finally {
        savingInfo.value = false
    }
}

const handleChangePassword = async () => {
    try {
        await passwordFormRef.value.validate()
        changingPassword.value = true
        const { data } = await changePassword({
            oldPassword: passwordForm.oldPassword,
            newPassword: passwordForm.newPassword
        })
        if (data.code === 200) {
            ElMessage.success('密码修改成功，请重新登录')
            setTimeout(() => {
                userStore.logoutAction()
                router.push('/auth/login')
            }, 1500)
        } else {
            ElMessage.error(data.msg || '修改失败')
        }
    } catch (e) {
        // 校验失败
    } finally {
        changingPassword.value = false
    }
}

const resetPasswordForm = () => {
    passwordFormRef.value?.resetFields()
}

const loadStats = async () => {
    loading.value = true
    try {
        const { data } = await getAdminStats()
        if (data.code === 200) {
            Object.assign(stats, data.data)
        }
    } catch (e) {
        // 静默
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    if (userStore.userInfo) {
        infoForm.nickname = userStore.userInfo.nickname || ''
        infoForm.email = userStore.userInfo.email || ''
    }
    loadStats()
})
</script>

<style scoped>
.admin-profile {
    padding: 20px;
}

.profile-card {
    background: #fff;
    border-radius: 12px;
    padding: 30px;
    text-align: center;
    margin-bottom: 16px;
    
    .avatar-section {
        padding-bottom: 20px;
        border-bottom: 1px solid #f0f0f0;
        
        h2 {
            margin: 16px 0 8px 0;
        }
        
        .user-email {
            color: #909399;
            margin: 0 0 12px 0;
            font-size: 14px;
        }
    }
}

.profile-stats {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
    padding-top: 20px;
    
    .stat-item {
        text-align: center;
        padding: 12px;
        background: #fdf6ec;
        border-radius: 8px;
        
        .stat-value {
            font-size: 22px;
            font-weight: 600;
            color: #e6a23c;
        }
        
        .stat-label {
            font-size: 12px;
            color: #909399;
            margin-top: 4px;
        }
    }
}

.menu-card, .info-card {
    background: #fff;
    border-radius: 12px;
    padding: 20px;
    margin-bottom: 16px;
    
    h4 {
        margin: 0 0 16px 0;
        font-size: 14px;
    }
}

.menu-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.3s;
    margin-bottom: 4px;
    
    &:hover {
        background: #f5f7fa;
    }
    
    .el-icon {
        font-size: 18px;
        color: #e6a23c;
    }
    
    span {
        font-size: 14px;
        color: #303133;
    }
}

.info-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 0;
    border-bottom: 1px solid #f5f5f5;
    
    &:last-child {
        border-bottom: none;
    }
    
    .info-label {
        font-size: 13px;
        color: #909399;
    }
    
    .info-value {
        font-size: 13px;
        color: #303133;
    }
}

.settings-card {
    background: #fff;
    border-radius: 12px;
    padding: 20px;
    
    :deep(.el-tabs__header) {
        margin-bottom: 24px;
    }
}

.info-form, .password-form {
    max-width: 500px;
}
</style>
