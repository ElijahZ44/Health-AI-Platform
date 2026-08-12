package com.gym.aispringboot.entity;

import lombok.Getter;

@Getter
public enum UserType {
    USER(1, "普通用户"),
    ADMIN(2, "管理员");

    private final Integer code;
    private final String description;

    UserType(Integer code, String description) {
        this.code = code;
        this.description = description;
    }

    public static UserType fromCode(Integer code) {
        if (code == null) {
            throw new IllegalArgumentException("用户类型不能为空");
        }
        for (UserType type : values()) {
            if (type.getCode().equals(code)) {
                return type;
            }
        }
        throw new IllegalArgumentException("未知的用户类型: " + code);
    }
}
