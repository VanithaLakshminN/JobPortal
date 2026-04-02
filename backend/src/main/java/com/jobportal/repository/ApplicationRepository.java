package com.jobportal.repository;

import com.jobportal.model.Application;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long> {
    boolean existsByJobIdAndCandidateId(Long jobId, Long candidateId);
    List<Application> findAllByCandidateIdOrderByIdDesc(Long candidateId);
    List<Application> findAllByJobIdOrderByIdDesc(Long jobId);
}
