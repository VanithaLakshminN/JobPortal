package com.jobportal.dto;

import lombok.Data;

@Data
public class JobResponse {
    private Long id;
    private String title;
    private String description;
    private String location;
    private Double salaryMin;
    private Double salaryMax;
    private String jobType;
    private String experienceRequired;
    private Long recruiterId;
}
