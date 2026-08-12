package com.gym.aispringboot.context;

import com.gym.aispringboot.entity.User;

public class UserContext {

    private static final ThreadLocal<User> USER_HOLDER = new ThreadLocal<>();

    public static void setUser(User user) {
        USER_HOLDER.set(user);
    }

    public static User getUser() {
        return USER_HOLDER.get();
    }

    public static Long getUserId() {
        User user = USER_HOLDER.get();
        return user != null ? user.getId() : null;
    }

    public static String getUsername() {
        User user = USER_HOLDER.get();
        return user != null ? user.getUsername() : null;
    }

    public static Integer getUserType() {
        User user = USER_HOLDER.get();
        return user != null ? user.getUserType() : null;
    }

    public static void clear() {
        USER_HOLDER.remove();
    }
}
