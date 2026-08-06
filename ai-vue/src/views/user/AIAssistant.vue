<template>
    <div class="ai-assistant-page">
        <div class="page-header">
            <div class="ai-badge">
                <el-icon :size="20"><ChatDotRound /></el-icon>
            </div>
            <div class="header-text">
                <h2>AI 心理助手 <span class="ai-name">小愈</span></h2>
                <p>24 小时智能陪伴，倾听你的心事</p>
            </div>
            <div class="header-right">
                <el-tag v-if="aiConfig.useMock" type="warning" effect="plain" size="small">
                    演示模式
                </el-tag>
                <el-tag v-else type="success" effect="dark" class="online-tag">
                    <span class="dot"></span> 在线
                </el-tag>
                <el-tooltip content="清空对话" placement="bottom">
                    <el-button circle :icon="Delete" @click="handleClear" />
                </el-tooltip>
            </div>
        </div>

        <div class="chat-container">
            <!-- 消息列表 -->
            <div ref="messagesRef" class="chat-messages">
                <div
                    v-for="msg in messages"
                    :key="msg.id"
                    class="message"
                    :class="msg.role === 'user' ? 'user-message' : 'ai-message'"
                >
                    <div class="avatar" :class="msg.role === 'user' ? 'user-avatar' : 'ai-avatar'">
                        <el-icon :size="18">
                            <User v-if="msg.role === 'user'" />
                            <ChatDotRound v-else />
                        </el-icon>
                    </div>
                    <div class="message-body">
                        <div class="message-content" v-text="msg.content" />
                        <div class="typing-indicator" v-if="msg.loading">
                            <span class="typing-dot"></span>
                        </div>
                    </div>
                </div>

                <!-- 空状态 -->
                <div v-if="messages.length === 0" class="empty-state">
                    <div class="empty-icon">🌱</div>
                    <p class="empty-title">和「小愈」聊聊天吧</p>
                    <p class="empty-desc">无论是开心的事，还是烦恼，我都在这里听你说</p>
                </div>
            </div>

            <!-- 输入区 -->
            <div class="chat-input">
                <div class="quick-actions">
                    <el-button
                        v-for="action in quickActions"
                        :key="action.text"
                        size="small"
                        round
                        :disabled="isStreaming"
                        @click="handleQuickAction(action)"
                    >
                        {{ action.icon }} {{ action.text }}
                    </el-button>
                </div>
                <div class="input-wrapper">
                    <el-input
                        v-model="inputText"
                        type="textarea"
                        :rows="2"
                        placeholder="输入你的消息... (Ctrl + Enter 发送)"
                        resize="none"
                        :disabled="isStreaming"
                        @keydown.enter.ctrl="handleSend"
                    />
                    <el-button
                        v-if="!isStreaming"
                        type="primary"
                        circle
                        :icon="Promotion"
                        @click="handleSend"
                        class="send-btn"
                    />
                    <el-button
                        v-else
                        type="danger"
                        circle
                        :icon="VideoPause"
                        @click="handleStop"
                        class="send-btn"
                    />
                </div>
                <div class="input-tip">
                    <el-icon><InfoFilled /></el-icon>
                    <span v-if="isStreaming">小愈正在思考中...</span>
                    <span v-else>按 Ctrl + Enter 发送</span>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
    ChatDotRound, Promotion, InfoFilled, User, Delete, VideoPause
} from '@element-plus/icons-vue'
import {
    streamChat, saveHistory, loadHistory, clearHistory, getAIConfig
} from '@/api/ai'

const aiConfig = getAIConfig()

// ====== 状态 ======
const messagesRef = ref(null)
const inputText = ref('')
const isStreaming = ref(false)
const messages = ref([])

// 当前流式请求的中断函数
let abortFn = null
// 当前正在流式输出的消息 id
let streamingMsgId = null
// 自增 id
let msgIdCounter = 0
const nextMsgId = () => ++msgIdCounter

const quickActions = [
    { icon: '😊', text: '今天心情不太好' },
    { icon: '😰', text: '最近有点焦虑' },
    { icon: '😴', text: '总是睡不好' },
    { icon: '💪', text: '想要放松一下' }
]

// ====== 自动滚动到底部 ======
const scrollToBottom = async () => {
    await nextTick()
    if (messagesRef.value) {
        messagesRef.value.scrollTop = messagesRef.value.scrollHeight
    }
}

// ====== 发送消息 ======
const handleSend = async () => {
    const content = inputText.value.trim()
    if (!content) return
    if (isStreaming.value) return

    // 添加用户消息
    messages.value.push({
        id: nextMsgId(),
        role: 'user',
        content,
        loading: false
    })
    inputText.value = ''
    scrollToBottom()

    // 添加 AI 占位消息（流式追加内容）
    const aiMsg = {
        id: nextMsgId(),
        role: 'assistant',
        content: '',
        loading: true
    }
    messages.value.push(aiMsg)
    streamingMsgId = aiMsg.id
    scrollToBottom()

    isStreaming.value = true
    startStream()
}

// ====== 启动流式请求 ======
const startStream = () => {
    // 构造对话历史（只取 role + content，且排除当前正在生成的空消息）
    const history = messages.value
        .filter(m => m.id !== streamingMsgId)
        .map(m => ({ role: m.role, content: m.content }))

    abortFn = streamChat({
        messages: history,
        onMessage: (chunk) => {
            const target = messages.value.find(m => m.id === streamingMsgId)
            if (target) {
                target.content += chunk
                scrollToBottom()
            }
        },
        onDone: () => {
            finishStream()
        },
        onError: (err) => {
            console.error('AI 对话失败', err)
            const target = messages.value.find(m => m.id === streamingMsgId)
            if (target) {
                if (!target.content) {
                    target.content = '抱歉，我暂时无法回复，请稍后再试。'
                }
                target.loading = false
            }
            finishStream()
            ElMessage.error('对话出错，请重试')
        }
    })
}

// ====== 流结束的统一清理 ======
const finishStream = () => {
    const target = messages.value.find(m => m.id === streamingMsgId)
    if (target) target.loading = false
    isStreaming.value = false
    abortFn = null
    streamingMsgId = null
    // 持久化对话历史
    saveHistory(messages.value.map(m => ({ role: m.role, content: m.content })))
}

// ====== 中断生成 ======
const handleStop = () => {
    if (abortFn) {
        abortFn()
        abortFn = null
    }
    // 中断后保留已生成内容
    const target = messages.value.find(m => m.id === streamingMsgId)
    if (target) {
        target.loading = false
        if (!target.content) target.content = '（已停止）'
    }
    isStreaming.value = false
    streamingMsgId = null
    // 中断后也持久化当前对话
    saveHistory(messages.value.map(m => ({ role: m.role, content: m.content })))
}

// ====== 快捷消息 ======
const handleQuickAction = (action) => {
    inputText.value = action.text
    handleSend()
}

// ====== 清空对话 ======
const handleClear = async () => {
    try {
        await ElMessageBox.confirm('确定要清空所有对话记录吗？', '提示', {
            type: 'warning',
            confirmButtonText: '清空',
            cancelButtonText: '取消'
        })
        // 先中断进行中的流式请求
        if (abortFn) {
            abortFn()
            abortFn = null
        }
        isStreaming.value = false
        streamingMsgId = null
        messages.value = []
        clearHistory()
        ElMessage.success('已清空对话')
    } catch {}
}

// ====== 生命周期 ======
onMounted(() => {
    // 恢复历史对话（过滤空内容，避免上次崩溃残留）
    const history = loadHistory().filter(m => m.content?.trim())
    if (history.length > 0) {
        messages.value = history.map(item => ({
            id: nextMsgId(),
            role: item.role,
            content: item.content,
            loading: false
        }))
        scrollToBottom()
    }
})

onBeforeUnmount(() => {
    // 离开页面时中断进行中的请求，避免内存泄漏与状态残留
    if (abortFn) {
        abortFn()
        abortFn = null
    }
    isStreaming.value = false
    streamingMsgId = null
})
</script>

<style scoped>
.ai-assistant-page {
    padding: 20px;
    height: 100%;
    display: flex;
    flex-direction: column;
}

.page-header {
    display: flex;
    align-items: center;
    gap: 16px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 12px;
    padding: 20px 24px;
    color: #fff;
    margin-bottom: 16px;

    .ai-badge {
        width: 48px;
        height: 48px;
        background: rgba(255, 255, 255, 0.2);
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
    }

    .header-text {
        flex: 1;

        h2 {
            margin: 0 0 4px 0;
            font-size: 20px;

            .ai-name {
                font-size: 14px;
                font-weight: 400;
                opacity: 0.85;
                margin-left: 6px;
            }
        }

        p {
            margin: 0;
            font-size: 13px;
            opacity: 0.9;
        }
    }

    .header-right {
        display: flex;
        align-items: center;
        gap: 10px;
    }

    .online-tag {
        display: flex;
        align-items: center;
        gap: 4px;

        .dot {
            width: 6px;
            height: 6px;
            background: #52c41a;
            border-radius: 50%;
            animation: pulse 2s infinite;
        }
    }
}

@keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
}

.chat-container {
    flex: 1;
    background: #fff;
    border-radius: 12px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    min-height: 0; /* 让 flex 子元素可滚动 */
}

.chat-messages {
    flex: 1;
    padding: 24px;
    overflow-y: auto;
}

.message {
    display: flex;
    gap: 12px;
    margin-bottom: 20px;

    .avatar {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;
        flex-shrink: 0;
    }

    .ai-avatar {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .user-avatar {
        background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
    }

    .message-body {
        max-width: 70%;
        min-width: 0;
    }

    .message-content {
        border-radius: 12px;
        padding: 14px 16px;
        line-height: 1.7;
        white-space: pre-wrap;
        word-break: break-word;
        font-size: 14px;
    }
}

.ai-message {
    .message-content {
        background: #f5f7fa;
        color: #303133;
    }
}

.user-message {
    flex-direction: row-reverse;

    .message-content {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: #fff;
    }
}

/* 打字光标 */
.typing-indicator {
    display: inline-block;
    margin-left: 2px;

    .typing-dot {
        display: inline-block;
        width: 6px;
        height: 14px;
        background: #667eea;
        border-radius: 1px;
        vertical-align: text-bottom;
        animation: blink 1s infinite;
    }
}

@keyframes blink {
    0%, 100% { opacity: 1; }
    50% { opacity: 0; }
}

/* 空状态 */
.empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: #909399;

    .empty-icon {
        font-size: 48px;
        margin-bottom: 16px;
    }

    .empty-title {
        font-size: 16px;
        color: #606266;
        margin: 0 0 8px 0;
    }

    .empty-desc {
        font-size: 13px;
        margin: 0;
    }
}

/* 输入区 */
.chat-input {
    border-top: 1px solid #f0f0f0;
    padding: 16px 24px;
    background: #fafafa;
}

.quick-actions {
    display: flex;
    gap: 8px;
    margin-bottom: 12px;
    flex-wrap: wrap;
}

.input-wrapper {
    display: flex;
    gap: 12px;
    align-items: flex-end;

    .el-textarea {
        flex: 1;
    }

    .send-btn {
        width: 40px;
        height: 40px;
        flex-shrink: 0;
    }
}

.input-tip {
    font-size: 12px;
    color: #909399;
    margin-top: 8px;
    display: flex;
    align-items: center;
    gap: 4px;
}
</style>
