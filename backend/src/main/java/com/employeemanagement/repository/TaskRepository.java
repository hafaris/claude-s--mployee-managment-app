package com.employeemanagement.repository;

import com.employeemanagement.entity.Task;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByTeamId(Long teamId);
    List<Task> findByAssigneeId(Long userId);
    List<Task> findByTeamIdAndStatus(Long teamId, Task.Status status);
    List<Task> findByAssigneeIdAndStatus(Long userId, Task.Status status);
}
