package com.jobportal.service;

import com.jobportal.dto.ApplicationRequest;
import com.jobportal.dto.ApplicationResponse;
import com.jobportal.exception.DuplicateResourceException;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.exception.BadRequestException;
import com.jobportal.model.Application;
import com.jobportal.model.Candidate;
import com.jobportal.model.Job;
import com.jobportal.model.Recruiter;
import com.jobportal.model.enums.ApplicationStatus;
import com.jobportal.repository.ApplicationRepository;
import com.jobportal.repository.CandidateRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.RecruiterRepository;
import com.jobportal.security.UserDetailsImpl;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
@Slf4j
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final CandidateRepository candidateRepository;
    private final RecruiterRepository recruiterRepository;
    private final JobRepository jobRepository;

    public void applyToJob(ApplicationRequest request, UserDetailsImpl userDetails) {
        Candidate candidate = candidateRepository.findByUserId(userDetails.getId() != null ? userDetails.getId() : -1L)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate profile not found"));

        if (candidate.getResumes() == null || candidate.getResumes().isEmpty() || candidate.getPhone() == null || candidate.getPhone().trim().isEmpty()) {
            throw new BadRequestException("Please complete your profile before applying");
        }

        Job job = jobRepository.findById(request.getJobId())
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

        if (applicationRepository.existsByJobIdAndCandidateId(job.getId() != null ? job.getId() : -1L, candidate.getId() != null ? candidate.getId() : -1L)) {
            throw new DuplicateResourceException("Already applied");
        }

        log.info("Saving application for jobId: {}", request.getJobId());

        Application application = new Application();
        application.setJob(job);
        application.setCandidate(candidate);
        application.setStatus(ApplicationStatus.APPLIED);
        // resume_id is allowed to be null natively!
        
        applicationRepository.save(application);
    }

    public List<ApplicationResponse> getMyApplications(UserDetailsImpl userDetails) {
        Candidate candidate = candidateRepository.findByUserId(userDetails.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Candidate profile not found"));

        return applicationRepository.findAllByCandidateIdOrderByIdDesc(candidate.getId())
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<ApplicationResponse> getJobApplicants(Long jobId, UserDetailsImpl userDetails) {
        Recruiter recruiter = recruiterRepository.findByUserId(userDetails.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found"));

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

        if (!job.getRecruiter().getId().equals(recruiter.getId())) {
            throw new AccessDeniedException("Unauthorized: You do not own this job");
        }

        return applicationRepository.findAllByJobIdOrderByIdDesc(job.getId() != null ? job.getId() : -1L)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public void updateApplicationStatus(Long applicationId, com.jobportal.dto.ApplicationStatusRequest request, UserDetailsImpl userDetails) {
        Recruiter recruiter = recruiterRepository.findByUserId(userDetails.getId() != null ? userDetails.getId() : -1L)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found"));

        Application application = applicationRepository.findById(applicationId != null ? applicationId : -1L)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        if (!application.getJob().getRecruiter().getId().equals(recruiter.getId())) {
            throw new AccessDeniedException("Unauthorized: You do not own this application");
        }

        application.setStatus(request.getStatus());
        applicationRepository.save(application);
    }

    private ApplicationResponse mapToResponse(Application application) {
        ApplicationResponse response = new ApplicationResponse();
        response.setId(application.getId());
        response.setJobId(application.getJob().getId());
        response.setJobTitle(application.getJob().getTitle());
        response.setCandidateId(application.getCandidate().getId());
        response.setCandidateName(application.getCandidate().getFirstName() + " " + application.getCandidate().getLastName());
        response.setCandidateEmail(application.getCandidate().getUser().getEmail());
        response.setStatus(application.getStatus().name());
        response.setCreatedAt(application.getCreatedAt());
        return response;
    }
}
