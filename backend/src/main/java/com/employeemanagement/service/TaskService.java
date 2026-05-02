package com.employeemanagement.service;

import com.employeemanagement.dto.TaskDto;
import com.employeemanagement.entity.Task;
import com.employeemanagement.entity.Team;
import com.employeemanagement.entity.User;
import com.employeemanagement.exception.AppException;
import com.employeemanagement.repository.TaskRepository;
import com.employeemanagement.repository.TeamRepository;
import com.employeemanagement.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final TeamRepository teamRepository;
    private final UserRepository userRepository;

    public List<TaskDto.Response> getTasksByTeam(Long teamId) {
        return taskRepository.findByTeamId(teamId).stream().map(this::toResponse).toList();
    }

    public List<TaskDto.Response> getTasksByUser(Long userId) {
        return taskRepository.findByAssigneeId(userId).stream().map(this::toResponse).toList();
    }

    public TaskDto.Response getTask(Long id) {
        return toResponse(findTaskOrThrow(id));
    }

    @Transactional
    public TaskDto.Response createTask(TaskDto.CreateRequest request, String creatorUsername) {
        Team team = teamRepository.findById(request.getTeamId())
                .orElseThrow(() -> new AppException("Team not found", HttpStatus.NOT_FOUND));
        User creator = userRepository.findByUsername(creatorUsername)
                .orElseThrow(() -> new AppException("User not found", HttpStatus.NOT_FOUND));

        Task task = Task.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .team(team)
                .createdBy(creator)
                .priority(request.getPriority())
                .dueDate(request.getDueDate())
                .status(Task.Status.TODO)
                .build();

        if (request.getAssigneeId() != null) {
            User assignee = userRepository.findById(request.getAssigneeId())
                    .orElseThrow(() -> new AppException("Assignee not found", HttpStatus.NOT_FOUND));
            task.setAssignee(assignee);
        }

        taskRepository.save(task);
        return toResponse(task);
    }

    @Transactional
    public TaskDto.Response updateTask(Long id, TaskDto.UpdateRequest request) {
        Task task = findTaskOrThrow(id);
        if (request.getTitle() != null) task.setTitle(request.getTitle());
        if (request.getDescription() != null) task.setDescription(request.getDescription());
        if (request.getStatus() != null) task.setStatus(request.getStatus());
        if (request.getPriority() != null) task.setPriority(request.getPriority());
        if (request.getDueDate() != null) task.setDueDate(request.getDueDate());
        if (request.getAssigneeId() != null) {
            User assignee = userRepository.findById(request.getAssigneeId())
                    .orElseThrow(() -> new AppException("Assignee not found", HttpStatus.NOT_FOUND));
            task.setAssignee(assignee);
        }
        taskRepository.save(task);
        return toResponse(task);
    }

    @Transactional
    public TaskDto.Response updateStatus(Long id, Task.Status status) {
        Task task = findTaskOrThrow(id);
        task.setStatus(status);
        taskRepository.save(task);
        return toResponse(task);
    }

    @Transactional
    public void deleteTask(Long id) {
        taskRepository.deleteById(id);
    }

    private TaskDto.Response toResponse(Task task) {
        TaskDto.Response resp = new TaskDto.Response();
        resp.setId(task.getId());
        resp.setTitle(task.getTitle());
        resp.setDescription(task.getDescription());
        resp.setStatus(task.getStatus().name());
        resp.setPriority(task.getPriority().name());
        resp.setDueDate(task.getDueDate());
        resp.setCreatedAt(task.getCreatedAt());
        resp.setUpdatedAt(task.getUpdatedAt());

        TaskDto.TeamInfo teamInfo = new TaskDto.TeamInfo();
        teamInfo.setId(task.getTeam().getId());
        teamInfo.setName(task.getTeam().getName());
        resp.setTeam(teamInfo);

        if (task.getAssignee() != null) {
            TaskDto.UserInfo assigneeInfo = new TaskDto.UserInfo();
            assigneeInfo.setId(task.getAssignee().getId());
            assigneeInfo.setFullName(task.getAssignee().getFullName());
            assigneeInfo.setUsername(task.getAssignee().getUsername());
            assigneeInfo.setPosition(task.getAssignee().getPosition());
            resp.setAssignee(assigneeInfo);
        }

        TaskDto.UserInfo creatorInfo = new TaskDto.UserInfo();
        creatorInfo.setId(task.getCreatedBy().getId());
        creatorInfo.setFullName(task.getCreatedBy().getFullName());
        creatorInfo.setUsername(task.getCreatedBy().getUsername());
        creatorInfo.setPosition(task.getCreatedBy().getPosition());
        resp.setCreatedBy(creatorInfo);

        return resp;
    }

    private Task findTaskOrThrow(Long id) {
        return taskRepository.findById(id)
                .orElseThrow(() -> new AppException("Task not found", HttpStatus.NOT_FOUND));
    }
}
