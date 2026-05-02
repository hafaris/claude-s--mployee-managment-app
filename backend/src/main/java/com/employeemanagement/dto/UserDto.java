package com.employeemanagement.dto;

import lombok.Data;

import java.time.LocalDateTime;

public class UserDto {

    @Data
    public static class Response {
        private Long id;
        private String username;
        private String email;
        private String fullName;
        private String phone;
        private String position;
        private String role;
        private Boolean isActive;
        private LocalDateTime createdAt;
    }
}
