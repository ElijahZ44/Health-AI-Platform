<template>
    <div class="user-profile" v-loading="loading">
        <el-row :gutter="20">
            <el-col :span="8">
                <div class="profile-card">
                    <div class="avatar-section">
                        <el-avatar :size="100" :style="{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }">
                            <el-icon :size="40"><UserFilled /></el-icon>
                        </el-avatar>
                        <h2>{{ userStore.userInfo?.username || '用户' }}</h2>
                        <p class="user-email">{{ userStore.userInfo?.email || 'user@example.com' }}</p>
                        <el-tag type="success" effect="dark">普通用户</el-tag>
                    </div>
                    
                    <div class="profile-stats">
                        <div class="stat-item">
                            <div class="stat-value">{{ stats.emotionCount }}</div>
                            <div class="stat-label">情感日志</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-value">{{ stats.consultCount }}</div>
                            <div class="stat-label">AI 对话</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-value">{{ stats.favoriteCount }}</div>
                            <div class="stat-label">收藏文章</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-value">{{ stats.streakDays }}</div>
                            <div class="stat-label">连续记录</div>
                        </div>
                    </div>
                </div>
                
                <div class="menu-card">
                    <h4>快捷菜单</h4>
                    <div class="menu-item" @click="goTo('/user/emotional')">
                        <el-icon><MagicStick /></el-icon>
                        <span>情感日志</span>
                    </div>
                    <div class="menu-item" @click="goTo('/user/knowledge')">
                        <el-icon><Reading /></el-icon>
                        <span>知识库</span>
                    </div>
                    <div class="menu-item" @click="goTo('/user/ai-assistant')">
                        <el-icon><ChatDotRound /></el-icon>
                        <span>AI 助手</span>
                    </div>
                    <div class="menu-item" @click="scrollToSettings">
                        <el-icon><Setting /></el-icon>
                        <span>账户设置</span>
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
                                <el-form-item label="性别">
                                    <el-radio-group v-model="infoForm.gender">
                                        <el-radio value="male">男</el-radio>
                                        <el-radio value="female">女</el-radio>
                                        <el-radio value="other">其他</el-radio>
                                    </el-radio-group>
                                </el-form-item>
                                <el-form-item label="生日">
                                    <el-date-picker 
                                        v-model="infoForm.birthday" 
                                        type="date" 
                                        placeholder="请选择日期"
                                        value-format="YYYY-MM-DD"
                                    />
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
                        
                        <el-tab-pane label="通知设置" name="notification">
                            <div class="notification-settings">
                                <div class="setting-item">
                                    <div class="setting-info">
                                        <div class="setting-title">每日心情提醒</div>
                                        <div class="setting-desc">每天定时提醒你记录心情</div>
                                    </div>
                                    <el-switch v-model="notificationSettings.dailyReminder" />
                                </div>
                                <div class="setting-item">
                                    <div class="setting-info">
                                        <div class="setting-title">AI 对话提醒</div>
                                        <div class="setting-desc">当有新的 AI 回复时通知你</div>
                                    </div>
                                    <el-switch v-model="notificationSettings.aiReply" />
                                </div>
                                <div class="setting-item">
                                    <div class="setting-info">
                                        <div class="setting-title">系统通知</div>
                                        <div class="setting-desc">接收系统更新和维护通知</div>
                                    </div>
                                    <el-switch v-model="notificationSettings.system" />
                                </div>
                            </div>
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
import { UserFilled, MagicStick, Reading, Setting, ChatDotRound } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { updateUserInfo, changePassword } from '@/api/user'
import { getMyStats } from '@/api/profile'

const userStore = useUserStore()
const router = useRouter()

const loading = ref(false)
const savingInfo = ref(false)
const changingPassword = ref(false)
const activeTab = ref('info')
const passwordFormRef = ref(null)

// 用户统计
const stats = reactive({
    emotionCount: 0,
    consultCount: 0,
    favoriteCount: 0,
    streakDays: 0
})

// 基本信息（从 store 恢复）
const infoForm = reactive({
    username: userStore.userInfo?.username || '',
    email: userStore.userInfo?.email || '',
    nickname: userStore.userInfo?.nickname || '',
    gender: userStore.userInfo?.gender || 'male',
    birthday: userStore.userInfo?.birthday || ''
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

const notificationSettings = reactive({
    dailyReminder: true,
    aiReply: true,
    system: false
})

const goTo = (path) => {
    router.push(path)
}

const scrollToSettings = () => {
    activeTab.value = 'notification'
}

// 保存基本信息
const handleSaveInfo = async () => {
    savingInfo.value = true
    try {
        const { data } = await updateUserInfo({
            nickname: infoForm.nickname,
            email: infoForm.email,
            gender: infoForm.gender,
            birthday: infoForm.birthday
        })
        if (data.code === 200) {
            // 同步到 store，保持全局用户信息一致
            userStore.setUserInfo({
                ...userStore.userInfo,
                nickname: infoForm.nickname,
                email: infoForm.email,
                gender: infoForm.gender,
                birthday: infoForm.birthday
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

// 修改密码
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
            // 修改密码后强制重新登录，保证 token 一致性
            setTimeout(() => {
                userStore.logoutAction()
                router.push('/auth/login')
            }, 1500)
        } else {
            ElMessage.error(data.msg || '修改失败')
        }
    } catch (e) {
        // 校验失败或网络错误
    } finally {
        changingPassword.value = false
    }
}

const resetPasswordForm = () => {
    passwordFormRef.value?.resetFields()
}

// 拉取统计数据
const loadStats = async () => {
    loading.value = true
    try {
        const { data } = await getMyStats()
        if (data.code === 200) {
            Object.assign(stats, data.data)
        }
    } catch (e) {
        // 静默失败，统计为 0
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    // 优先从 store 恢复用户信息（页面刷新后 store 会重新读 localStorage）
    if (userStore.userInfo) {
        infoForm.nickname = userStore.userInfo.nickname || ''
        infoForm.email = userStore.userInfo.email || ''
        infoForm.gender = userStore.userInfo.gender || 'male'
        infoForm.birthday = userStore.userInfo.birthday || ''
    }
    loadStats()
})
</script>

<style scoped>
.user-profile {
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
        background: #f9fafc;
        border-radius: 8px;
        
        .stat-value {
            font-size: 22px;
            font-weight: 600;
            color: #667eea;
        }
        
        .stat-label {
            font-size: 12px;
            color: #909399;
            margin-top: 4px;
        }
    }
}

.menu-card {
    background: #fff;
    border-radius: 12px;
    padding: 20px;
    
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
        color: #667eea;
    }
    
    span {
        font-size: 14px;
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

.notification-settings {
    max-width: 500px;
}

.setting-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px 0;
    border-bottom: 1px solid #f0f0f0;
    
    &:last-child {
        border-bottom: none;
    }
    
    .setting-info {
        .setting-title {
            font-size: 14px;
            color: #303133;
            margin-bottom: 4px;
        }
        
        .setting-desc {
            font-size: 12px;
            color: #909399;
        }
    }
}
</style>
