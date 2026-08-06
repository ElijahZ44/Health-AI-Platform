// ====== 配置（从环境变量读取）======
const AI_API_KEY = import.meta.env.VITE_AI_API_KEY || ''
const AI_API_URL = import.meta.env.VITE_AI_API_URL || ''
const AI_MODEL = import.meta.env.VITE_AI_MODEL || 'gpt-3.5-turbo'
// 未配置 Key 时强制走 Mock
const USE_MOCK = !AI_API_KEY || import.meta.env.VITE_AI_USE_MOCK === 'true'

// 系统提示词：让大模型扮演心理咨询师
const SYSTEM_PROMPT = `你是一位专业、温暖的心理健康助手，名叫"小愈"。
你的职责是：
1. 倾听用户的烦恼和情绪，给予共情和理解
2. 提供基于心理学知识的温和建议，不评判、不说教
3. 引导用户进行情绪调节、呼吸放松等练习
4. 当察觉用户可能有严重心理问题时，温和建议其寻求专业心理咨询师帮助

注意事项：
- 语气温暖、亲切、有耐心，像朋友一样聊天
- 回复简洁有重点，避免长篇大论
- 不开具药物处方，不做临床诊断
- 如果用户表达自伤倾向，立即建议拨打心理援助热线（如 400-161-9995）`

// ====== Mock 流式回复池（按关键词匹配）======
const mockReplyMap = [
    {
        keywords: ['焦虑', '紧张', '压力', '喘不过气'],
        reply: '我能感受到你现在的焦虑，这种感觉确实让人很难受。🫂\n\n我们一起来做个简单的呼吸练习好吗？\n\n1. 慢慢吸气 4 秒，感受空气进入身体\n2. 屏住呼吸 7 秒\n3. 缓缓呼气 8 秒，把紧张感一起呼出去\n\n重复 4 次，焦虑感会明显减轻。试试看？'
    },
    {
        keywords: ['心情不好', '难过', '低落', '不开心', '丧'],
        reply: '听到你说心情不好，我想先给你一个拥抱。🤗\n\n情绪低落是很正常的，不必勉强自己马上好起来。能告诉我具体发生了什么吗？\n\n有时候，把烦恼说出来本身就能让心情轻松一些。我会在这里认真听你说。'
    },
    {
        keywords: ['睡不着', '失眠', '睡眠'],
        reply: '失眠确实很折磨人。🌙 几个小建议给你：\n\n• 睡前 1 小时放下手机，蓝光会抑制褪黑素\n• 试试 4-7-8 呼吸法帮助入睡\n• 卧室保持凉爽、黑暗、安静\n• 如果躺下 20 分钟还睡不着，起来做点安静的事再回床\n\n最近是有什么心事影响睡眠吗？'
    },
    {
        keywords: ['孤独', '一个人', '没人懂'],
        reply: '孤独感真的很沉重，我理解你的感受。💚\n\n你不是一个人在承受，至少此刻我在这里陪着你。\n\n如果想找人倾诉但又不知道和谁说，可以试试：\n• 写日记，把情绪流出来\n• 参加兴趣社群，认识同频的人\n• 必要时寻求专业心理支持\n\n你愿意和我多聊聊最近发生的事吗？'
    },
    {
        keywords: ['生气', '愤怒', '气死', '吵架'],
        reply: '生气是人之常情，不必为此自责。😤\n\n不过在情绪最强烈的时候，我们先不急着做决定。试试：\n\n1. 离开现场，给自己 10 分钟冷静\n2. 深呼吸 5 次，让心跳慢下来\n3. 用"我感到…因为…我希望…"的方式表达，而不是指责\n\n愿意和我说说是什么让你这么生气吗？'
    },
    {
        keywords: ['工作', '学业', '考试', '项目', '截止'],
        reply: '面对工作或学业压力，确实容易让人焦虑。💪\n\n一个实用的方法：把大任务拆成小块，只关注眼前这一步要做什么。\n\n记住：你不必一次性完成所有事，完成一小步就是进步。\n\n最近最让你头疼的是哪件事？我们一起拆解看看。'
    },
    {
        keywords: ['谢谢', '感谢', '有用'],
        reply: '不客气，能帮到你我很开心。😊\n\n记住，照顾好自己的情绪是一件值得长期坚持的事。\n\n有任何想聊的，随时来找我，我一直都在。'
    }
]

const defaultReply = '我在认真听你说。💚\n\n你能再多描述一些你的感受吗？比如这件事让你想到了什么、身体有什么反应？\n\n了解更多，我才能更好地陪着你。'

// 根据 user 消息内容匹配 mock 回复
const getMockReply = (userMessage) => {
    for (const item of mockReplyMap) {
        if (item.keywords.some(kw => userMessage.includes(kw))) {
            return item.reply
        }
    }
    return defaultReply
}

// ====== Mock 流式输出（逐字吐出）======
const mockStream = (text, { onMessage, onDone, signal }) => {
    // 按字符拆分，模拟流式输出
    const chars = Array.from(text)
    let index = 0
    let stopped = false

    const abortHandler = () => { stopped = true }
    if (signal) signal.addEventListener('abort', abortHandler)

    const tick = () => {
        if (stopped) {
            if (signal) signal.removeEventListener('abort', abortHandler)
            return
        }
        if (index >= chars.length) {
            if (signal) signal.removeEventListener('abort', abortHandler)
            onDone?.()
            return
        }
        // 每次吐 1-3 个字符，节奏更自然
        const step = Math.min(chars.length - index, 1 + Math.floor(Math.random() * 2))
        const chunk = chars.slice(index, index + step).join('')
        onMessage?.(chunk)
        index += step
        // 标点符号稍作停顿，更像真人
        const delay = /[，。！？\n]/.test(chunk) ? 120 : 40 + Math.random() * 40
        setTimeout(tick, delay)
    }
    setTimeout(tick, 300) // 先停顿一下，模拟"思考"
}

// ====== SSE 数据解析（OpenAI 兼容格式）======
// 处理跨 chunk 的多字节字符和未完成的 SSE 行
const parseSSEStream = async (response, { onMessage, onDone, signal }) => {
    const reader = response.body.getReader()
    const decoder = new TextDecoder('utf-8')
    let buffer = '' // 缓冲未解析完的数据

    try {
        while (true) {
            if (signal?.aborted) {
                reader.cancel()
                break
            }
            const { done, value } = await reader.read()
            if (done) break

            buffer += decoder.decode(value, { stream: true })
            // SSE 以双换行分隔事件
            const lines = buffer.split('\n')
            // 最后一段可能不完整，留到下次
            buffer = lines.pop() || ''

            for (const line of lines) {
                const trimmed = line.trim()
                if (!trimmed || !trimmed.startsWith('data:')) continue
                const data = trimmed.slice(5).trim()
                if (data === '[DONE]') {
                    onDone?.()
                    return
                }
                try {
                    const json = JSON.parse(data)
                    const delta = json.choices?.[0]?.delta?.content
                    if (delta) onMessage?.(delta)
                } catch {
                    // 忽略无法解析的行（如心跳注释）
                }
            }
        }
        onDone?.()
    } finally {
        reader.releaseLock()
    }
}

// ====== 对外接口：流式对话 ======
/**
 * 发起流式对话
 * @param {Object} options
 * @param {Array<{role:string,content:string}>} options.messages 对话历史
 * @param {(chunk:string)=>void} options.onMessage 每收到一段文本回调
 * @param {()=>void} options.onDone 流结束回调
 * @param {(err:Error)=>void} options.onError 错误回调
 * @param {AbortSignal} options.signal 中断信号
 * @returns {Function} abort 函数，调用后中断流
 */
export const streamChat = ({ messages, onMessage, onDone, onError, signal }) => {
    const controller = new AbortController()
    // 外部 signal 与内部 controller 联动
    if (signal) {
        if (signal.aborted) controller.abort()
        else signal.addEventListener('abort', () => controller.abort())
    }

    const safeError = (err) => {
        if (controller.signal.aborted) return // 主动中断不算错误
        onError?.(err)
    }

    if (USE_MOCK) {
        // ===== Mock 模式 =====
        const lastUserMsg = [...messages].reverse().find(m => m.role === 'user')
        const reply = getMockReply(lastUserMsg?.content || '')
        mockStream(reply, { onMessage, onDone, signal: controller.signal })
        return () => controller.abort()
    }

    // ===== 真实接口模式 =====
    ;(async () => {
        try {
            const response = await fetch(AI_API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${AI_API_KEY}`
                },
                body: JSON.stringify({
                    model: AI_MODEL,
                    stream: true,
                    messages: [
                        { role: 'system', content: SYSTEM_PROMPT },
                        ...messages
                    ]
                }),
                signal: controller.signal
            })

            if (!response.ok) {
                const errText = await response.text().catch(() => '')
                throw new Error(`接口返回 ${response.status}：${errText || response.statusText}`)
            }

            if (!response.body) throw new Error('响应不支持流式读取')

            await parseSSEStream(response, { onMessage, onDone, signal: controller.signal })
        } catch (err) {
            if (err.name === 'AbortError') return
            safeError(err)
        }
    })()

    return () => controller.abort()
}

// ====== 对话历史持久化（可选：保存到本地）======
const HISTORY_KEY = 'ai_chat_history'
const MAX_HISTORY = 20 // 最多保留 20 轮

export const saveHistory = (messages) => {
    try {
        // 只保存最近 N 条，避免存储过大
        const trimmed = messages.slice(-MAX_HISTORY * 2)
        localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed))
    } catch (e) {
        console.warn('保存对话历史失败', e)
    }
}

export const loadHistory = () => {
    try {
        const saved = localStorage.getItem(HISTORY_KEY)
        return saved ? JSON.parse(saved) : []
    } catch {
        return []
    }
}

export const clearHistory = () => {
    localStorage.removeItem(HISTORY_KEY)
}

// 暴露配置信息（供 UI 显示当前模式）
export const getAIConfig = () => ({
    useMock: USE_MOCK,
    hasApiKey: !!AI_API_KEY,
    model: AI_MODEL
})
