package com.jobportal.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/test")
public class TestController {

    @GetMapping("/protected")
    public ResponseEntity<String> protectedEndpoint() {
        return ResponseEntity.ok("Access granted");
    }

    @GetMapping("/recruiter")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<String> recruiterEndpoint() {
        return ResponseEntity.ok("Success");
    }
}
