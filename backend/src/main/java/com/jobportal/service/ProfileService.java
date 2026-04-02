package com.jobportal.service;

import com.jobportal.dto.ProfileRequest;
import com.jobportal.dto.ProfileResponse;
import com.jobportal.exception.BadRequestException;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.model.Candidate;
import com.jobportal.model.Resume;
import com.jobportal.repository.CandidateRepository;
import com.jobportal.repository.ResumeRepository;
import com.jobportal.security.UserDetailsImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.util.StringUtils;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final CandidateRepository candidateRepository;
    private final ResumeRepository resumeRepository;
    
    // Hardcoded absolute path for MVP inside project root
    private final String UPLOAD_DIR = "uploads/resumes/";

    public ProfileResponse getProfile(UserDetailsImpl userDetails) {
        Candidate candidate = candidateRepository.findByUserId(userDetails.getId() != null ? userDetails.getId() : -1L)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate profile not found"));

        return mapToResponse(candidate);
    }

    public ProfileResponse updateProfile(ProfileRequest request, UserDetailsImpl userDetails) {
        Candidate candidate = candidateRepository.findByUserId(userDetails.getId() != null ? userDetails.getId() : -1L)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate profile not found"));

        if (StringUtils.hasText(request.getFullName())) {
            String[] names = request.getFullName().trim().split(" ", 2);
            candidate.setFirstName(names[0]);
            candidate.setLastName(names.length > 1 ? names[1] : "");
        }

        candidate.setPhone(request.getPhone());
        candidate.setEducation(request.getEducation());
        candidate.setLinkedin(request.getLinkedin());
        candidate.setGithub(request.getGithub());

        candidateRepository.save(candidate);

        return mapToResponse(candidate);
    }

    public void uploadResume(MultipartFile file, UserDetailsImpl userDetails) {
        if (file.isEmpty() || file.getContentType() == null || !file.getContentType().equals("application/pdf")) {
            throw new BadRequestException("Only valid PDF files are allowed");
        }

        Candidate candidate = candidateRepository.findByUserId(userDetails.getId() != null ? userDetails.getId() : -1L)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate profile not found"));

        try {
            Path uploadPath = Paths.get(UPLOAD_DIR);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            String filename = UUID.randomUUID().toString() + ".pdf";
            Path filePath = uploadPath.resolve(filename);
            
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            Resume resume = new Resume();
            resume.setCandidate(candidate);
            resume.setFilePath(filePath.toString());
            resume.setFileType("application/pdf");
            resume.setFileSize(file.getSize());
            resume.setIsPrimary(true);
            
            resumeRepository.save(resume);

        } catch (IOException e) {
            throw new RuntimeException("Failed to store resume file", e);
        }
    }

    private ProfileResponse mapToResponse(Candidate candidate) {
        ProfileResponse response = new ProfileResponse();
        response.setEmail(candidate.getUser().getEmail());
        response.setFullName(candidate.getFirstName() + " " + candidate.getLastName());
        response.setPhone(candidate.getPhone());
        response.setEducation(candidate.getEducation());
        response.setLinkedin(candidate.getLinkedin());
        response.setGithub(candidate.getGithub());
        
        resumeRepository.findFirstByCandidateIdOrderByCreatedAtDesc(candidate.getId() != null ? candidate.getId() : -1L)
                .ifPresent(r -> response.setResumeUrl(r.getFilePath()));
                
        return response;
    }
}
