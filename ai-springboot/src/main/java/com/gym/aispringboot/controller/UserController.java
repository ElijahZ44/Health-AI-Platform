package com.gym.aispringboot.controller;

import com.gym.aispringboot.DTO.command.UserLoginCommandDTO;
import com.gym.aispringboot.DTO.command.UserRegisterCommandDTO;
import com.gym.aispringboot.DTO.response.UserInfoResponseDTO;
import com.gym.aispringboot.DTO.response.UserLoginResponseDTO;
import com.gym.aispringboot.Service.UserService;
import jakarta.annotation.Resource;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import com.gym.aispringboot.common.Result;

@RestController
@RequestMapping("/api/user")
public class UserController {

    @Resource
    private UserService userService;

    @PostMapping("/login")
    public Result<UserLoginResponseDTO> login(@Valid @RequestBody UserLoginCommandDTO commandDTO) {
        return userService.login(commandDTO);
    }

    @PostMapping("/register")
    public Result<UserInfoResponseDTO> register(@Valid @RequestBody UserRegisterCommandDTO commandDTO) {
        return userService.register(commandDTO);
    }

    @GetMapping("/info")
    public Result<UserInfoResponseDTO> getUserInfo() {
        return userService.getUserInfo();
    }

    @PostMapping("/logout")
    public Result<Void> logout() {
        return userService.logout();
    }
}
