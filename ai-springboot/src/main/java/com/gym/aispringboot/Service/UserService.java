package com.gym.aispringboot.Service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.gym.aispringboot.DTO.command.UserLoginCommandDTO;
import com.gym.aispringboot.DTO.command.UserRegisterCommandDTO;
import com.gym.aispringboot.DTO.response.UserInfoResponseDTO;
import com.gym.aispringboot.DTO.response.UserLoginResponseDTO;
import com.gym.aispringboot.common.Result;
import com.gym.aispringboot.context.UserContext;
import com.gym.aispringboot.entity.User;
import com.gym.aispringboot.entity.UserStatus;
import com.gym.aispringboot.entity.UserType;
import com.gym.aispringboot.mapper.UserMapper;
import com.gym.aispringboot.utils.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
public class UserService {

    private static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    private final UserMapper userMapper;
    private final JwtUtils jwtUtils;
    private final BCryptPasswordEncoder passwordEncoder;

    public Result<UserLoginResponseDTO> login(UserLoginCommandDTO commandDTO) {
        LambdaQueryWrapper<User> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(User::getUsername, commandDTO.getUsername())
                .or()
                .eq(User::getEmail, commandDTO.getUsername());
        queryWrapper.last("LIMIT 1");

        User user = userMapper.selectOne(queryWrapper);
        if (user == null) {
            return Result.fail("用户不存在");
        }

        if (!passwordEncoder.matches(commandDTO.getPassword(), user.getPassword())) {
            return Result.fail("密码错误");
        }

        if (user.isDisabled()) {
            return Result.fail("账号已被禁用，请联系管理员");
        }

        UserLoginResponseDTO responseDTO = buildLoginResponse(user);
        return Result.ok(responseDTO);
    }

    public Result<UserInfoResponseDTO> register(UserRegisterCommandDTO commandDTO) {
        // 检查用户名是否已存在
        Long usernameCount = userMapper.selectCount(
                new LambdaQueryWrapper<User>().eq(User::getUsername, commandDTO.getUsername())
        );
        if (usernameCount > 0) {
            return Result.fail("用户名已被注册");
        }

        // 检查邮箱是否已存在
        Long emailCount = userMapper.selectCount(
                new LambdaQueryWrapper<User>().eq(User::getEmail, commandDTO.getEmail())
        );
        if (emailCount > 0) {
            return Result.fail("邮箱已被注册");
        }

        User user = User.builder()
                .username(commandDTO.getUsername())
                .email(commandDTO.getEmail())
                .phone(commandDTO.getPhone())
                .password(passwordEncoder.encode(commandDTO.getPassword()))
                .nickname(commandDTO.getNickname())
                .userType(UserType.USER.getCode())
                .status(UserStatus.NORMAL.getCode())
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        userMapper.insert(user);

        UserInfoResponseDTO responseDTO = convertToUserInfo(user);
        return Result.ok(responseDTO);
    }

    public Result<UserInfoResponseDTO> getUserInfo() {
        User user = UserContext.getUser();
        if (user == null) {
            return Result.fail("用户不存在");
        }
        UserInfoResponseDTO responseDTO = convertToUserInfo(user);
        return Result.ok(responseDTO);
    }

    public Result<Void> logout() {
        UserContext.clear();
        return Result.ok();
    }

    private UserLoginResponseDTO buildLoginResponse(User user) {
        UserLoginResponseDTO response = new UserLoginResponseDTO();
        response.setToken(jwtUtils.generateToken(user));
        response.setRoleType(user.getUserTypeDisplayName());

        UserLoginResponseDTO.UserDetailResponseDTO detail = new UserLoginResponseDTO.UserDetailResponseDTO();
        fillUserDetail(detail, user);

        response.setUser(detail);
        return response;
    }

    private void fillUserDetail(UserLoginResponseDTO.UserDetailResponseDTO detail, User user) {
        detail.setId(user.getId());
        detail.setUsername(user.getUsername());
        detail.setEmail(user.getEmail());
        detail.setNickname(user.getNickname());
        detail.setPhone(user.getPhone());
        detail.setAvatar(user.getAvatar());
        detail.setRole(getRoleName(user.getUserType()));
        detail.setDisplayName(user.getDisplayName());
        detail.setUserType(user.getUserType());
        detail.setUserTypeDisplayName(user.getUserTypeDisplayName());
        detail.setStatus(user.getStatus());
        detail.setStatusDisplayName(user.getStatusDisplayName());
        detail.setGender(user.getGender() != null ? user.getGender().toString() : null);
        detail.setGenderDisplayName(getGenderDisplayName(user.getGender()));
        detail.setBirthday(user.getBirthday() != null ? user.getBirthday().format(DATE_FORMATTER) : null);
        detail.setCreateAt(user.getCreatedAt() != null ? user.getCreatedAt().format(DATE_TIME_FORMATTER) : null);
        detail.setUpdateAt(user.getUpdatedAt() != null ? user.getUpdatedAt().format(DATE_TIME_FORMATTER) : null);
    }

    private UserInfoResponseDTO convertToUserInfo(User user) {
        UserInfoResponseDTO dto = new UserInfoResponseDTO();
        dto.setId(user.getId());
        dto.setUsername(user.getUsername());
        dto.setEmail(user.getEmail());
        dto.setNickname(user.getNickname());
        dto.setPhone(user.getPhone());
        dto.setAvatar(user.getAvatar());
        dto.setRole(getRoleName(user.getUserType()));
        dto.setDisplayName(user.getDisplayName());
        dto.setUserType(user.getUserType());
        dto.setUserTypeDisplayName(user.getUserTypeDisplayName());
        dto.setStatus(user.getStatus());
        dto.setStatusDisplayName(user.getStatusDisplayName());
        dto.setGender(user.getGender() != null ? user.getGender().toString() : null);
        dto.setGenderDisplayName(getGenderDisplayName(user.getGender()));
        dto.setBirthday(user.getBirthday() != null ? user.getBirthday().format(DATE_FORMATTER) : null);
        dto.setCreateAt(user.getCreatedAt() != null ? user.getCreatedAt().format(DATE_TIME_FORMATTER) : null);
        dto.setUpdateAt(user.getUpdatedAt() != null ? user.getUpdatedAt().format(DATE_TIME_FORMATTER) : null);
        return dto;
    }

    private String getRoleName(Integer userType) {
        if (userType == null) {
            return "user";
        }
        return userType == UserType.ADMIN.getCode() ? "admin" : "user";
    }

    private String getGenderDisplayName(Integer gender) {
        if (gender == null) {
            return "未知";
        }
        return switch (gender) {
            case 1 -> "男";
            case 2 -> "女";
            default -> "未知";
        };
    }
}
