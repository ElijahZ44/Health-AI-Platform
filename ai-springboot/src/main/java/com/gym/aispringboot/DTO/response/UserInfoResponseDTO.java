package com.gym.aispringboot.DTO.response;

import lombok.Data;

@Data
public class UserInfoResponseDTO {
    private Long id;
    private String username;
    private String email;
    private String nickname;
    private String phone;
    private String role;
    private String displayName;
    private Integer userType;
    private String userTypeDisplayName;
    private Integer status;
    private String statusDisplayName;
    private String avatar;
    private String gender;
    private String genderDisplayName;
    private String birthday;
    private String createAt;
    private String updateAt;
}
