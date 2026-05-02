package com.employeemanagement.repository;

import com.employeemanagement.entity.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByTeamId(Long teamId);
    List<Task> findByAssigneeId(Long userId);
    List<Task> findByTeamIdAndStatus(Long teamId, Task.Status status);
    List<Task> findByAssigneeIdAndStatus(Long userId, Task.Status status);

    @Query("SELECT MAX(t.teamTaskNumber) FROM Task t WHERE t.team.id = :teamId")
    Integer findMaxTeamTaskNumberByTeamId(@Param("teamId") Long teamId);
}
