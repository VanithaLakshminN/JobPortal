package com.jobportal.service;

import com.jobportal.dto.JobRequest;
import com.jobportal.dto.JobResponse;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.model.Job;
import com.jobportal.model.Recruiter;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.RecruiterRepository;
import com.jobportal.security.UserDetailsImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class JobService {

    private final JobRepository jobRepository;
    private final RecruiterRepository recruiterRepository;

    public void createJob(JobRequest request, UserDetailsImpl userDetails) {
        Recruiter recruiter = recruiterRepository.findByUserId(userDetails.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found"));

        Job job = new Job();
        job.setTitle(request.getTitle());
        job.setDescription(request.getDescription());
        job.setLocation(request.getLocation());
        job.setSalaryMin(request.getSalaryMin());
        job.setSalaryMax(request.getSalaryMax());
        job.setJobType(request.getJobType());
        job.setExperienceRequired(request.getExperienceRequired());
        
        job.setRecruiter(recruiter);
        
        // Optional company fallback
        if (recruiter.getCompany() != null) {
            job.setCompany(recruiter.getCompany());
        }

        jobRepository.save(job);
    }

    public List<JobResponse> getAllJobs() {
        return jobRepository.findAllByOrderByIdDesc().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<JobResponse> getMyJobs(UserDetailsImpl userDetails) {
        Recruiter recruiter = recruiterRepository.findByUserId(userDetails.getId() != null ? userDetails.getId() : -1L)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found"));

        return jobRepository.findAllByRecruiterIdOrderByIdDesc(recruiter.getId() != null ? recruiter.getId() : -1L)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public JobResponse getJobById(Long id) {
        Job job = jobRepository.findById(id != null ? id : -1L)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + id));
        return mapToResponse(job);
    }

    private JobResponse mapToResponse(Job job) {
        JobResponse response = new JobResponse();
        response.setId(job.getId());
        response.setTitle(job.getTitle());
        response.setDescription(job.getDescription());
        response.setLocation(job.getLocation());
        response.setSalaryMin(job.getSalaryMin());
        response.setSalaryMax(job.getSalaryMax());
        response.setJobType(job.getJobType());
        response.setExperienceRequired(job.getExperienceRequired());
        response.setRecruiterId(job.getRecruiter().getId());
        return response;
    }
}
