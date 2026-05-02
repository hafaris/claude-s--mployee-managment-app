package com.employeemanagement.repository;

import com.employeemanagement.entity.Team;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface TeamRepository extends JpaRepository<Team, Long> {

    List<Team> findByIsActiveTrue();

    @Query("SELECT t FROM Team t JOIN t.members tm WHERE tm.user.id = :userId AND t.isActive = true")
    List<Team> findTeamsByMemberId(Long userId);

    List<Team> findByManagerIdAndIsActiveTrue(Long managerId);
}
