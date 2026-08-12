package com.gym.aispringboot.filter;

import com.gym.aispringboot.common.ResultCode;
import com.gym.aispringboot.config.JwtProperties;
import com.gym.aispringboot.context.UserContext;
import com.gym.aispringboot.entity.User;
import com.gym.aispringboot.mapper.UserMapper;
import com.gym.aispringboot.utils.JwtUtils;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Set;

@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthFilter extends OncePerRequestFilter {

    private static final Set<String> WHITE_LIST = Set.of(
            "/api/user/login",
            "/api/user/register",
            "/api/test",
            "/error"
    );

    private final JwtProperties jwtProperties;
    private final JwtUtils jwtUtils;
    private final UserMapper userMapper;
    private final ObjectMapper objectMapper;

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        return WHITE_LIST.stream().anyMatch(path::startsWith);
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        String token = request.getHeader(jwtProperties.getHeaderName());

        if (token == null || token.isEmpty()) {
            sendError(response, ResultCode.UNAUTHORIZED.getCode(), "请先登录");
            return;
        }

        try {
            if (jwtUtils.isTokenExpired(token)) {
                sendError(response, ResultCode.TOKEN_EXPIRED.getCode(), "登录已过期，请重新登录");
                return;
            }

            Long userId = jwtUtils.getUserId(token);
            User user = userMapper.selectById(userId);
            if (user == null) {
                sendError(response, ResultCode.USER_NOT_EXIST.getCode(), "用户不存在");
                return;
            }

            if (user.isDisabled()) {
                sendError(response, ResultCode.ACCESS_UNAUTHORIZED.getCode(), "账号已被禁用");
                return;
            }

            UserContext.setUser(user);
            filterChain.doFilter(request, response);

        } catch (Exception e) {
            log.warn("JWT解析失败: {}", e.getMessage());
            sendError(response, ResultCode.TOKEN_INVALID.getCode(), "Token无效");
        } finally {
            UserContext.clear();
        }
    }

    private void sendError(HttpServletResponse response, String code, String msg) throws IOException {
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType("application/json;charset=UTF-8");

        java.util.Map<String, Object> body = java.util.Map.of(
                "code", code,
                "msg", msg,
                "data", null
        );
        response.getWriter().write(objectMapper.writeValueAsString(body));
    }
}
