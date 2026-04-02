package com.jobportal.dto;

import lombok.Data;

@Data
public class ProfileRequest {
    private String fullName;
    private String phone;
    private String education;
    private String linkedin;
    private String github;
}
