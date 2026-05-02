package com.employeemanagement.dto;

import com.employeemanagement.entity.Task;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class TaskDto {

    @Data
    public static class CreateRequest {
        @NotBlank
        private String title;
        private String description;
        @NotNull
        private Long teamId;
        private Long assigneeId;
        private Task.Priority priority = Task.Priority.MEDIUM;
        private LocalDate dueDate;
    }

    @Data
    public static class UpdateRequest {
        private String title;
        private String description;
        private Long assigneeId;
        private Task.Status status;
        private Task.Priority priority;
        private LocalDate dueDate;
    }

    @Data
    public static class Response {
        private Long id;
        private String taskRef;
        private String title;
        private String description;
        private String status;
        private String priority;
        private TeamInfo team;
        private UserInfo assignee;
        private UserInfo createdBy;
        private LocalDate dueDate;
        private LocalDateTime completedAt;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }

    @Data
    public static class TeamInfo {
        private Long id;
        private String name;
    }

    @Data
    public static class UserInfo {
        private Long id;
        private String fullName;
        private String username;
        private String position;
    }
}
