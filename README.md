# 🌿 Health AI Platform — 心理健康助手全栈平台

> 基于 Spring Boot + Vue 3 的心理健康智能陪伴平台，提供 AI 流式对话、情绪日记、知识库等核心功能。

## 项目简介

Health AI Platform 是一个面向用户端和管理端的心理健康辅助平台。前端采用 Vue 3 + Element Plus 构建响应式界面，后端使用 Spring Boot + MyBatis-Plus 提供 RESTful API，核心 AI 对话功能基于 SSE（Server-Sent Events）实现流式输出，让用户与 AI 心理咨询师「小愈」进行自然、流畅的实时对话。

### 核心亮点

- **AI SSE 流式对话** — 后端通过 OkHttp 调用大模型 API，使用 SseEmitter 实时推送 token 级流式响应，前端 fetch + ReadableStream 解析，打字机效果丝滑自然
- **JWT 认证体系** — 完整的 Token 生成/校验/白名单/上下文链路，BCrypt 密码加密
- **双端架构** — 用户端（AI 对话、情绪记录）+ 管理端（数据看板、内容管理）
- **OpenAI 兼容** — 后端 AI Service 兼容 OpenAI API 格式，支持 OpenAI / DeepSeek / 通义千问等模型

---

## 技术栈

### 后端（ai-springboot）

| 技术 | 版本 | 用途 |
|------|------|------|
| Spring Boot | 4.1.0 | Web 框架 |
| Java | 17 | 运行环境 |
| MyBatis-Plus | 3.5.17 | ORM 框架 |
| MySQL | 8.x | 数据库 |
| JJWT | 0.12.6 | JWT Token 生成与解析 |
| BCrypt | Spring Security Crypto | 密码加密 |
| OkHttp | 4.12.0 | 调用大模型 API |
| Jackson | - | JSON 序列化 |
| Lombok | - | 简化样板代码 |

### 前端（ai-vue）

| 技术 | 版本 | 用途 |
|------|------|------|
| Vue | 3.5.x | 前端框架 |
| Vite | 8.x | 构建工具 |
| Element Plus | 2.14.x | UI 组件库 |
| Pinia | 4.x | 状态管理 |
| Vue Router | 4.x | 路由管理 |
| Axios | 1.x | HTTP 请求 |
| ECharts | 6.x | 数据可视化 |
| Sass | 1.x | CSS 预处理器 |

---

## 项目结构

```
Health-AI-Platform/
├── ai-springboot/                    # 后端 Spring Boot 项目
│   ├── src/main/java/com/gym/aispringboot/
│   │   ├── AiSpringbootApplication.java      # 启动类（@MapperScan）
│   │   ├── config/
│   │   │   ├── AiProperties.java             # AI 大模型配置属性
│   │   │   ├── JwtProperties.java            # JWT 配置属性
│   │   │   ├── PasswordConfig.java           # BCrypt 编码器
│   │   │   └── WebMvcConfig.java            # CORS 跨域配置
│   │   ├── controller/
│   │   │   ├── AiController.java             # AI SSE 流式对话接口
│   │   │   ├── UserController.java           # 用户认证接口
│   │   │   └── Test.java                     # 测试接口
│   │   ├── Service/
│   │   │   ├── AiService.java                # 大模型调用 + SSE 流式输出
│   │   │   └── UserService.java              # 用户业务逻辑
│   │   ├── DTO/
│   │   │   ├── command/                      # 请求 DTO
│   │   │   │   ├── AiChatCommandDTO.java
│   │   │   │   ├── UserLoginCommandDTO.java
│   │   │   │   └── UserRegisterCommandDTO.java
│   │   │   └── response/                    # 响应 DTO
│   │   │       ├── UserLoginResponseDTO.java
│   │   │       └── UserInfoResponseDTO.java
│   │   ├── entity/
│   │   │   ├── User.java                     # 用户实体
│   │   │   ├── UserType.java                 # 用户类型枚举
│   │   │   └── UserStatus.java              # 用户状态枚举
│   │   ├── mapper/
│   │   │   └── UserMapper.java              # MyBatis-Plus Mapper
│   │   ├── filter/
│   │   │   └── JwtAuthFilter.java           # JWT 认证过滤器
│   │   ├── context/
│   │   │   └── UserContext.java             # ThreadLocal 用户上下文
│   │   ├── utils/
│   │   │   └── JwtUtils.java                # JWT 工具类
│   │   └── common/
│   │       ├── Result.java                  # 统一响应封装
│   │       ├── ResultCode.java             # 响应码枚举
│   │       └── GlobalExceptionHandler.java  # 全局异常处理
│   ├── src/main/resources/
│   │   └── application.yml                  # 配置文件
│   └── pom.xml
│
├── ai-vue/                           # 前端 Vue 3 项目
│   ├── src/
│   │   ├── api/                      # API 请求层
│   │   │   ├── ai.js                 # AI 流式对话（SSE 解析）
│   │   │   ├── user.js               # 用户认证 API
│   │   │   ├── dashboard.js          # 管理端数据 API
│   │   │   └── ...
│   │   ├── components/               # 公共组件
│   │   │   ├── BackendLayout.vue     # 管理端布局
│   │   │   ├── UserLayout.vue        # 用户端布局
│   │   │   └── ...
│   │   ├── views/
│   │   │   ├── login.vue             # 登录页
│   │   │   ├── register.vue         # 注册页
│   │   │   ├── dashboard.vue        # 管理端-数据看板
│   │   │   ├── knowledge.vue         # 管理端-知识库管理
│   │   │   ├── consulations.vue      # 管理端-咨询记录
│   │   │   ├── emotional.vue        # 管理端-情感日志
│   │   │   ├── profile.vue          # 管理端-个人中心
│   │   │   └── user/                # 用户端页面
│   │   │       ├── AIAssistant.vue   # AI 心理助手（流式对话）
│   │   │       ├── Home.vue         # 用户首页
│   │   │       ├── Knowledge.vue    # 知识库
│   │   │       ├── Emotional.vue    # 情绪日记
│   │   │       └── Profile.vue      # 个人中心
│   │   ├── router/index.js          # 路由配置 + 路由守卫
│   │   ├── stores/                  # Pinia 状态管理
│   │   │   ├── user.js              # 用户状态（token/登录/登出）
│   │   │   └── admin.js             # 管理端状态
│   │   ├── utils/request.js         # Axios 实例 + 拦截器
│   │   └── App.vue
│   ├── vite.config.js               # Vite 配置（代理到后端 1236）
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 功能模块

### 用户端

| 功能 | 路由 | 说明 |
|------|------|------|
| 用户首页 | `/user/home` | 展示快捷入口和推荐内容 |
| AI 心理助手 | `/user/ai-assistant` | 与 AI 心理咨询师「小愈」实时流式对话，支持中断、快捷消息 |
| 知识库 | `/user/knowledge` | 浏览心理健康知识文章 |
| 情绪日记 | `/user/emotional` | 记录每日情绪与心情 |
| 个人中心 | `/user/profile` | 查看/编辑个人信息、修改密码 |

### 管理端

| 功能 | 路由 | 说明 |
|------|------|------|
| 数据看板 | `/back/dashboard` | ECharts 数据可视化分析 |
| 知识库管理 | `/back/knowledge` | 管理知识文章内容 |
| 咨询记录 | `/back/consulations` | 查看用户 AI 对话记录 |
| 情感日志 | `/back/emotional` | 查看用户情绪日记数据 |
| 个人中心 | `/back/profile` | 管理员个人信息 |

### 后端 API

| 方法 | 路径 | 认证 | 说明 |
|------|------|------|------|
| POST | `/api/user/login` | 公开 | 用户登录，返回 JWT Token |
| POST | `/api/user/register` | 公开 | 用户注册 |
| GET | `/api/user/info` | 需 Token | 获取当前登录用户信息 |
| POST | `/api/user/logout` | 需 Token | 登出 |
| POST | `/api/ai/chat` | 需 Token | AI 流式对话（SSE） |
| GET | `/api/test` | 公开 | 健康检查 |

---

## 快速开始

### 环境要求

- **JDK** 17+
- **Node.js** 18+
- **MySQL** 8.x
- **Maven** 3.9+（或使用项目自带的 mvnw）

### 1. 克隆仓库

```bash
git clone git@github.com:ElijahZ44/Health-AI-Platform.git
cd Health-AI-Platform
```

### 2. 数据库准备

创建 MySQL 数据库：

```sql
CREATE DATABASE IF NOT EXISTS mental_health_assistant
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;
```

创建用户表：

```sql
CREATE TABLE `user` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `username` VARCHAR(50) NOT NULL COMMENT '用户名',
  `email` VARCHAR(100) NOT NULL COMMENT '邮箱',
  `phone` VARCHAR(20) DEFAULT NULL COMMENT '手机号',
  `password` VARCHAR(255) NOT NULL COMMENT '密码（BCrypt加密）',
  `nickname` VARCHAR(50) DEFAULT NULL COMMENT '昵称',
  `avatar` VARCHAR(255) DEFAULT NULL COMMENT '头像路径',
  `gender` INT DEFAULT NULL COMMENT '性别 1:男 2:女',
  `birthday` DATE DEFAULT NULL COMMENT '生日',
  `user_type` INT NOT NULL DEFAULT 1 COMMENT '用户类型 1:普通用户 2:管理员',
  `status` INT NOT NULL DEFAULT 1 COMMENT '状态 0:禁用 1:正常',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`),
  UNIQUE KEY `uk_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';
```

插入一个管理员账号（密码为 BCrypt 加密的 `123456`）：

```sql
INSERT INTO `user` (`username`, `email`, `password`, `user_type`, `status`)
VALUES ('admin', 'admin@example.com',
  '$2a$10$N.ZOn9G6/YLFixA5lgg0neZ6K5ZPsK3Bz5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z',
  2, 1);
```

> 提示：BCrypt 每次加密结果不同，建议通过注册接口创建账号，或在数据库中先存明文密码，首次登录后系统会自动校验。更推荐的做法是启动后端后通过 `/api/user/register` 接口注册一个账号，再在数据库中手动将 `user_type` 改为 `2`（管理员）。

### 3. 启动后端

```bash
cd ai-springboot

# 修改配置（数据库密码、AI API Key）
# 编辑 src/main/resources/application.yml

# 编译并运行
./mvnw clean compile
./mvnw spring-boot:run
```

后端默认运行在 `http://localhost:1236`

**关键配置说明**（`application.yml`）：

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/mental_health_assistant
    username: root
    password: 你的数据库密码

ai:
  api-key: "sk-your-api-key"           # 大模型 API Key
  api-url: "https://api.openai.com/v1/chat/completions"  # 大模型接口地址
  model: "gpt-3.5-turbo"              # 模型名称
  system-prompt: "你是一位专业、温暖的心理健康助手..."  # 系统提示词
```

### 4. 启动前端

```bash
cd ai-vue

# 安装依赖
npm install

# 配置环境变量
cp .env.example .env.development
# 编辑 .env.development，设置 VITE_AI_USE_MOCK=false 以使用真实 AI 对话

# 启动开发服务器
npm run dev
```

前端默认运行在 `http://localhost:5173`，自动代理 `/api` 请求到后端 `localhost:1236`

### 5. 访问应用

- 用户端：`http://localhost:5173/user/home`
- 管理端：`http://localhost:5173/back/dashboard`
- 登录页：`http://localhost:5173/auth/login`

---

## AI 流式对话架构

```
用户输入消息
    ↓
前端 streamChat() → fetch POST /api/ai/chat (header: token)
    ↓
Vite Proxy → localhost:1236
    ↓
JwtAuthFilter 校验 JWT → 通过
    ↓
AiController.chat() → 返回 SseEmitter
    ↓ (异步线程)
AiService.streamChat()
    ↓ OkHttp POST (stream=true, Authorization: Bearer sk-xxx)
大模型 API (OpenAI / DeepSeek / 通义千问)
    ↓ SSE 流式返回 data: {"choices":[{"delta":{"content":"你"}}]}
    ↓
AiService 逐行解析 → 提取 delta.content
    ↓
SseEmitter.send() → 前端
    ↓
前端 parseSSEStream() → 解析 data: {...}
    ↓ 提取 choices[0].delta.content
onMessage(chunk) → 追加到消息气泡
    ↓
data: [DONE] → onDone() → 流结束
```

### Mock 模式

前端内置 Mock 模式，无需配置 API Key 即可体验流式对话效果：

- `.env.development` 中设置 `VITE_AI_USE_MOCK=true` 开启
- Mock 会根据关键词（焦虑、失眠、孤独等）匹配预设回复，逐字吐出模拟流式效果

---

## JWT 认证流程

```
登录 → UserService.login() → BCrypt 校验密码 → JwtUtils.generateToken() → 返回 Token
     ↓
前端保存 Token 到 localStorage
     ↓
后续请求 → 请求头携带 token: <JWT>
     ↓
JwtAuthFilter → 校验 Token → 查询用户 → 检查状态 → UserContext.setUser()
     ↓
Controller 通过 UserContext.getUser() 获取当前用户
     ↓
请求结束 → UserContext.clear()
```

### 白名单路径（无需 Token）

- `/api/user/login` — 登录
- `/api/user/register` — 注册
- `/api/test` — 健康检查

---

## 部署

### 后端打包

```bash
cd ai-springboot
./mvnw clean package -DskipTests
# 生成的 jar 包在 target/ 目录下
java -jar target/ai-springboot-0.0.1-SNAPSHOT.jar
```

### 前端打包

```bash
cd ai-vue
npm run build
# 生成的静态文件在 dist/ 目录下
```

---

## 开发计划

- [ ] 对话历史持久化到数据库
- [ ] AI 对话内容安全审核
- [ ] 用户情绪趋势分析
- [ ] 知识库文章管理 CRUD
- [ ] 管理端数据统计接口
- [ ] WebSocket 实时通知
- [ ] 移动端适配

---

## License

本项目仅供学习交流使用，不得用于商业用途。

---

## 作者

**ElijahZ44** — [GitHub](https://github.com/ElijahZ44)
