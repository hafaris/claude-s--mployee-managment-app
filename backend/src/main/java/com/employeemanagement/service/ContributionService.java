package com.employeemanagement.service;

import com.employeemanagement.dto.ContributionDto;
import com.employeemanagement.entity.Task;
import com.employeemanagement.entity.TeamMember;
import com.employeemanagement.exception.AppException;
import com.employeemanagement.repository.TaskRepository;
import com.employeemanagement.repository.TeamMemberRepository;
import com.employeemanagement.repository.TeamRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ContributionService {

    private final TeamRepository teamRepository;
    private final TeamMemberRepository teamMemberRepository;
    private final TaskRepository taskRepository;

    public ContributionDto.TeamReport getTeamReport(Long teamId) {
        var team = teamRepository.findById(teamId)
                .orElseThrow(() -> new AppException("Team not found", HttpStatus.NOT_FOUND));

        List<TeamMember> members = teamMemberRepository.findByTeamId(teamId);
        List<Task> teamTasks = taskRepository.findByTeamId(teamId);
        LocalDate today = LocalDate.now();

        List<ContributionDto.MemberContribution> contributions = members.stream()
                .map(tm -> buildContribution(tm, teamTasks, today))
                .toList();

        ContributionDto.TeamReport report = new ContributionDto.TeamReport();
        report.setTeamId(teamId);
        report.setTeamName(team.getName());
        report.setTotalTasks(teamTasks.size());
        report.setTotalMembers(members.size());
        report.setGeneratedAt(LocalDateTime.now());
        report.setMemberContributions(contributions);
        return report;
    }

    private ContributionDto.MemberContribution buildContribution(TeamMember tm, List<Task> teamTasks, LocalDate today) {
        Long userId = tm.getUser().getId();
        List<Task> userTasks = teamTasks.stream()
                .filter(t -> t.getAssignee() != null && t.getAssignee().getId().equals(userId))
                .toList();

        int total = userTasks.size();
        int completed = 0, onTime = 0, late = 0, inProgress = 0, todo = 0, overdue = 0, cancelled = 0;

        for (Task t : userTasks) {
            switch (t.getStatus()) {
                case DONE -> {
                    completed++;
                    LocalDate finishedOn = t.getCompletedAt() != null
                            ? t.getCompletedAt().toLocalDate()
                            : t.getUpdatedAt().toLocalDate();
                    if (t.getDueDate() == null || !finishedOn.isAfter(t.getDueDate())) {
                        onTime++;
                    } else {
                        late++;
                    }
                }
                case IN_PROGRESS, IN_REVIEW -> {
                    inProgress++;
                    if (t.getDueDate() != null && t.getDueDate().isBefore(today)) overdue++;
                }
                case TODO -> {
                    todo++;
                    if (t.getDueDate() != null && t.getDueDate().isBefore(today)) overdue++;
                }
                case CANCELLED -> cancelled++;
            }
        }

        double completionRate = total > 0 ? round1(completed * 100.0 / total) : 0.0;
        double onTimeRate = completed > 0 ? round1(onTime * 100.0 / completed) : 0.0;
        double performanceScore = round1(completionRate * 0.5 + onTimeRate * 0.5);

        ContributionDto.MemberContribution c = new ContributionDto.MemberContribution();
        c.setUserId(userId);
        c.setFullName(tm.getUser().getFullName());
        c.setUsername(tm.getUser().getUsername());
        c.setPosition(tm.getUser().getPosition());
        c.setTotalAssigned(total);
        c.setCompleted(completed);
        c.setCompletedOnTime(onTime);
        c.setCompletedLate(late);
        c.setInProgress(inProgress);
        c.setTodo(todo);
        c.setOverdue(overdue);
        c.setCancelled(cancelled);
        c.setCompletionRate(completionRate);
        c.setOnTimeDeliveryRate(onTimeRate);
        c.setPerformanceScore(performanceScore);
        return c;
    }

    private static double round1(double value) {
        return Math.round(value * 10.0) / 10.0;
    }
}
