package com.gym.aispringboot.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Data
@Component
@ConfigurationProperties(prefix = "ai")
public class AiProperties {
    private String apiKey;
    private String apiUrl;
    private String model = "gpt-3.5-turbo";
    private String systemPrompt;
    private Integer timeout = 60;
    private Integer maxTokens = 2048;
    private Double temperature = 0.8;
}
