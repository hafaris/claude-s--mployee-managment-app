package com.employeemanagement.dto;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

public class ContributionDto {

    @Data
    public static class MemberContribution {
        private Long userId;
        private String fullName;
        private String username;
        private String position;

        private int totalAssigned;
        private int completed;
        private int completedOnTime;
        private int completedLate;
        private int inProgress;
        private int todo;
        private int overdue;
        private int cancelled;

        /** completed / totalAssigned * 100, rounded to 1 decimal */
        private double completionRate;
        /** completedOnTime / completed * 100, rounded to 1 decimal */
        private double onTimeDeliveryRate;
        /** weighted composite: completionRate * 0.5 + onTimeDeliveryRate * 0.5 */
        private double performanceScore;
    }

    @Data
    public static class TeamReport {
        private Long teamId;
        private String teamName;
        private int totalTasks;
        private int totalMembers;
        private LocalDateTime generatedAt;
        private List<MemberContribution> memberContributions;
    }
}
