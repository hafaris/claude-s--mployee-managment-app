package com.employeemanagement.controller;

import com.employeemanagement.dto.ContributionDto;
import com.employeemanagement.service.ContributionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/teams")
@RequiredArgsConstructor
public class ContributionController {

    private final ContributionService contributionService;

    @GetMapping("/{teamId}/report")
    public ResponseEntity<ContributionDto.TeamReport> getTeamReport(@PathVariable Long teamId) {
        return ResponseEntity.ok(contributionService.getTeamReport(teamId));
    }
}
