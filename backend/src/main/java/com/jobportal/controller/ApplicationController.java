package com.jobportal.controller;

import com.jobportal.dto.ApplicationRequest;
import com.jobportal.dto.ApplicationResponse;
import com.jobportal.security.UserDetailsImpl;
import com.jobportal.service.ApplicationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/applications")
@RequiredArgsConstructor
public class ApplicationController {

    private final ApplicationService applicationService;

    @PostMapping
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<Map<String, String>> applyToJob(
            @Valid @RequestBody ApplicationRequest request,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        
        applicationService.applyToJob(request, userDetails);
        
        Map<String, String> response = new HashMap<>();
        response.put("message", "Application submitted successfully");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<List<ApplicationResponse>> getMyApplications(
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(applicationService.getMyApplications(userDetails));
    }

    @GetMapping("/job/{jobId}")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<List<ApplicationResponse>> getJobApplicants(
            @PathVariable Long jobId,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(applicationService.getJobApplicants(jobId, userDetails));
    }

    @PutMapping("/{applicationId}/status")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<Map<String, String>> updateApplicationStatus(
            @PathVariable Long applicationId,
            @Valid @RequestBody com.jobportal.dto.ApplicationStatusRequest request,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        
        applicationService.updateApplicationStatus(applicationId, request, userDetails);
        
        Map<String, String> response = new HashMap<>();
        response.put("message", "Application status updated");
        return ResponseEntity.ok(response);
    }
}
