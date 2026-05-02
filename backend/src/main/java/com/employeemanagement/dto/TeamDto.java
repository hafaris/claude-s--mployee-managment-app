package com.employeemanagement.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

public class TeamDto {

    @Data
    public static class CreateRequest {
        @NotBlank
        private String name;
        private String description;
        private Long managerId;
    }

    @Data
    public static class UpdateRequest {
        private String name;
        private String description;
        private Long managerId;
    }

    @Data
    public static class Response {
        private Long id;
        private String name;
        private String description;
        private ManagerInfo manager;
        private int memberCount;
        private int taskCount;
        private LocalDateTime createdAt;
        private List<MemberInfo> members;
    }

    @Data
    public static class ManagerInfo {
        private Long id;
        private String fullName;
        private String username;
        private String position;
    }

    @Data
    public static class MemberInfo {
        private Long id;
        private Long userId;
        private String fullName;
        private String username;
        private String email;
        private String position;
        private LocalDateTime joinedAt;
    }
}
