package com.gym.aispringboot.controller;

import com.gym.aispringboot.DTO.command.AiChatCommandDTO;
import com.gym.aispringboot.Service.AiService;
import jakarta.annotation.Resource;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@RestController
@RequestMapping("/api/ai")
public class AiController {

    @Resource
    private AiService aiService;

    /**
     * AI 流式对话接口（SSE）
     * 前端通过 fetch + ReadableStream 读取 SSE 数据
     */
    @PostMapping(value = "/chat", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter chat(@Valid @RequestBody AiChatCommandDTO commandDTO) {
        log.info("AI对话请求，消息数: {}", commandDTO.getMessages().size());

        List<Map<String, String>> messages = commandDTO.getMessages().stream()
                .map(m -> Map.of("role", m.getRole(), "content", m.getContent()))
                .collect(Collectors.toList());

        return aiService.streamChat(messages);
    }
}
