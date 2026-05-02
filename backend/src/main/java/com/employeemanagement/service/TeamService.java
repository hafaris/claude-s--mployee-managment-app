package com.employeemanagement.service;

import com.employeemanagement.dto.TeamDto;
import com.employeemanagement.entity.Team;
import com.employeemanagement.entity.TeamMember;
import com.employeemanagement.entity.User;
import com.employeemanagement.exception.AppException;
import com.employeemanagement.repository.TeamMemberRepository;
import com.employeemanagement.repository.TeamRepository;
import com.employeemanagement.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TeamService {

    private final TeamRepository teamRepository;
    private final TeamMemberRepository teamMemberRepository;
    private final UserRepository userRepository;

    public List<TeamDto.Response> getAllTeams() {
        return teamRepository.findByIsActiveTrue().stream()
                .map(this::toResponse)
                .toList();
    }

    public TeamDto.Response getTeam(Long id) {
        Team team = findTeamOrThrow(id);
        return toResponseWithMembers(team);
    }

    @Transactional
    public TeamDto.Response createTeam(TeamDto.CreateRequest request) {
        Team team = Team.builder()
                .name(request.getName())
                .description(request.getDescription())
                .isActive(true)
                .build();
        if (request.getManagerId() != null) {
            User manager = findUserOrThrow(request.getManagerId());
            team.setManager(manager);
        }
        teamRepository.save(team);
        return toResponseWithMembers(team);
    }

    @Transactional
    public TeamDto.Response updateTeam(Long id, TeamDto.UpdateRequest request) {
        Team team = findTeamOrThrow(id);
        if (request.getName() != null) team.setName(request.getName());
        if (request.getDescription() != null) team.setDescription(request.getDescription());
        if (request.getManagerId() != null) {
            User manager = findUserOrThrow(request.getManagerId());
            team.setManager(manager);
        }
        teamRepository.save(team);
        return toResponseWithMembers(team);
    }

    @Transactional
    public void deleteTeam(Long id) {
        Team team = findTeamOrThrow(id);
        team.setIsActive(false);
        teamRepository.save(team);
    }

    @Transactional
    public TeamDto.Response addMember(Long teamId, Long userId) {
        Team team = findTeamOrThrow(teamId);
        User user = findUserOrThrow(userId);
        if (teamMemberRepository.existsByTeamIdAndUserId(teamId, userId)) {
            throw new AppException("User is already a member of this team");
        }
        TeamMember member = TeamMember.builder().team(team).user(user).build();
        teamMemberRepository.save(member);
        return toResponseWithMembers(teamRepository.findById(teamId).get());
    }

    @Transactional
    public void removeMember(Long teamId, Long userId) {
        if (!teamMemberRepository.existsByTeamIdAndUserId(teamId, userId)) {
            throw new AppException("User is not a member of this team", HttpStatus.NOT_FOUND);
        }
        teamMemberRepository.deleteByTeamIdAndUserId(teamId, userId);
    }

    private TeamDto.Response toResponse(Team team) {
        TeamDto.Response resp = new TeamDto.Response();
        resp.setId(team.getId());
        resp.setName(team.getName());
        resp.setDescription(team.getDescription());
        resp.setCreatedAt(team.getCreatedAt());
        resp.setMemberCount(team.getMembers().size());
        resp.setTaskCount(team.getTasks().size());
        if (team.getManager() != null) {
            TeamDto.ManagerInfo mgr = new TeamDto.ManagerInfo();
            mgr.setId(team.getManager().getId());
            mgr.setFullName(team.getManager().getFullName());
            mgr.setUsername(team.getManager().getUsername());
            mgr.setPosition(team.getManager().getPosition());
            resp.setManager(mgr);
        }
        return resp;
    }

    private TeamDto.Response toResponseWithMembers(Team team) {
        TeamDto.Response resp = toResponse(team);
        List<TeamDto.MemberInfo> members = teamMemberRepository.findByTeamId(team.getId()).stream()
                .map(tm -> {
                    TeamDto.MemberInfo m = new TeamDto.MemberInfo();
                    m.setId(tm.getId());
                    m.setUserId(tm.getUser().getId());
                    m.setFullName(tm.getUser().getFullName());
                    m.setUsername(tm.getUser().getUsername());
                    m.setEmail(tm.getUser().getEmail());
                    m.setPosition(tm.getUser().getPosition());
                    m.setJoinedAt(tm.getJoinedAt());
                    return m;
                }).toList();
        resp.setMembers(members);
        return resp;
    }

    private Team findTeamOrThrow(Long id) {
        return teamRepository.findById(id)
                .orElseThrow(() -> new AppException("Team not found", HttpStatus.NOT_FOUND));
    }

    private User findUserOrThrow(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new AppException("User not found", HttpStatus.NOT_FOUND));
    }
}
