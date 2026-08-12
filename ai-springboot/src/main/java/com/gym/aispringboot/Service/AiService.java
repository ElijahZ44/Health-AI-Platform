package com.gym.aispringboot.Service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.gym.aispringboot.config.AiProperties;
import com.gym.aispringboot.context.UserContext;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import okhttp3.*;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class AiService {

    private final AiProperties aiProperties;
    private final ObjectMapper objectMapper;

    private static final MediaType JSON_MEDIA_TYPE = MediaType.get("application/json; charset=utf-8");

    /**
     * 流式对话：调用大模型 API，通过 SseEmitter 将结果流式推送给前端
     */
    public SseEmitter streamChat(List<Map<String, String>> messages) {
        // 超时时间 = 配置的 timeout * 1000，额外加 10s 缓冲
        SseEmitter emitter = new SseEmitter((aiProperties.getTimeout() + 10) * 1000L);

        // 在新线程中执行，避免阻塞 Controller 线程
        new Thread(() -> {
            OkHttpClient client = null;
            Call call = null;
            try {
                // 构建请求体
                List<Map<String, String>> fullMessages = new ArrayList<>();

                // 系统提示词
                if (aiProperties.getSystemPrompt() != null && !aiProperties.getSystemPrompt().isEmpty()) {
                    Map<String, String> systemMsg = new HashMap<>();
                    systemMsg.put("role", "system");
                    systemMsg.put("content", aiProperties.getSystemPrompt());
                    fullMessages.add(systemMsg);
                }

                // 用户对话历史
                fullMessages.addAll(messages);

                Map<String, Object> requestBody = new HashMap<>();
                requestBody.put("model", aiProperties.getModel());
                requestBody.put("messages", fullMessages);
                requestBody.put("stream", true);
                requestBody.put("max_tokens", aiProperties.getMaxTokens());
                requestBody.put("temperature", aiProperties.getTemperature());

                String jsonBody = objectMapper.writeValueAsString(requestBody);

                // 构建 OkHttp 请求
                client = new OkHttpClient.Builder()
                        .connectTimeout(30, java.util.concurrent.TimeUnit.SECONDS)
                        .readTimeout(aiProperties.getTimeout() + 10, java.util.concurrent.TimeUnit.SECONDS)
                        .build();

                Request request = new Request.Builder()
                        .url(aiProperties.getApiUrl())
                        .header("Authorization", "Bearer " + aiProperties.getApiKey())
                        .header("Content-Type", "application/json")
                        .header("Accept", "text/event-stream")
                        .post(RequestBody.create(jsonBody, JSON_MEDIA_TYPE))
                        .build();

                call = client.newCall(request);
                Response response = call.execute();

                if (!response.isSuccessful()) {
                    String errBody = response.body() != null ? response.body().string() : "";
                    log.error("大模型API调用失败: {} {}", response.code(), errBody);
                    sendErrorEvent(emitter, "AI服务暂时不可用，请稍后再试");
                    return;
                }

                // 逐行读取 SSE 流
                ResponseBody responseBody = response.body();
                if (responseBody == null) {
                    sendErrorEvent(emitter, "AI响应为空");
                    return;
                }

                BufferedReader reader = new BufferedReader(new InputStreamReader(responseBody.byteStream(), java.nio.charset.StandardCharsets.UTF_8));
                String line;
                while ((line = reader.readLine()) != null) {
                    String trimmed = line.trim();
                    if (trimmed.isEmpty() || !trimmed.startsWith("data:")) continue;

                    String data = trimmed.substring(5).trim();
                    if ("[DONE]".equals(data)) break;

                    // 解析 OpenAI 格式的 SSE 数据，提取 delta.content
                    try {
                        Map<?, ?> json = objectMapper.readValue(data, Map.class);
                        List<?> choices = (List<?>) json.get("choices");
                        if (choices != null && !choices.isEmpty()) {
                            Map<?, ?> choice = (Map<?, ?>) choices.get(0);
                            Map<?, ?> delta = (Map<?, ?>) choice.get("delta");
                            if (delta != null) {
                                String content = (String) delta.get("content");
                                if (content != null && !content.isEmpty()) {
                                    // 构造 OpenAI 兼容格式发给前端
                                    String sseData = objectMapper.writeValueAsString(Map.of(
                                            "choices", List.of(Map.of("delta", Map.of("content", content)))
                                    ));
                                    emitter.send(SseEmitter.event().data(sseData));
                                }
                            }
                        }
                    } catch (Exception e) {
                        // 忽略解析失败的行
                    }
                }

                // 发送 [DONE] 标记流结束
                emitter.send(SseEmitter.event().data("[DONE]"));
                emitter.complete();

            } catch (Exception e) {
                if (e instanceof java.io.IOException && e.getMessage() != null && e.getMessage().contains("Broken pipe")) {
                    // 客户端主动断开，正常情况
                    log.info("客户端断开SSE连接");
                } else {
                    log.error("AI流式对话异常", e);
                    sendErrorEvent(emitter, "对话过程中出现错误");
                }
            } finally {
                if (call != null) call.cancel();
                if (client != null) {
                    // OkHttpClient 的连接池在 client 中，cancel 后会自动清理
                }
            }
        });

        // 设置超时和错误回调
        emitter.onTimeout(() -> {
            log.warn("SSE连接超时");
            emitter.complete();
        });
        emitter.onError(throwable -> {
            log.warn("SSE连接错误: {}", throwable.getMessage());
        });

        return emitter;
    }

    private void sendErrorEvent(SseEmitter emitter, String errorMsg) {
        try {
            String sseData = objectMapper.writeValueAsString(Map.of(
                    "choices", List.of(Map.of("delta", Map.of("content", "抱歉，" + errorMsg + "。请稍后再试。")))
            ));
            emitter.send(SseEmitter.event().data(sseData));
            emitter.send(SseEmitter.event().data("[DONE]"));
            emitter.complete();
        } catch (Exception e) {
            log.error("发送错误事件失败", e);
            emitter.completeWithError(e);
        }
    }
}
