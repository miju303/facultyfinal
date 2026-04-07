package com.faculty.system.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.faculty.system.entity.Faculty;
import com.faculty.system.enums.Role;

import java.util.List;
import java.util.Optional;

public interface FacultyRepository extends JpaRepository<Faculty, Long> {
    Optional<Faculty> findByEmail(String email);
    List<Faculty> findByDepartment(String department);
    List<Faculty> findByRole(Role role);

    @org.springframework.data.jpa.repository.Query("SELECT COUNT(f) FROM Faculty f")
    long countTotalFaculty();
    
    @org.springframework.data.jpa.repository.Query("SELECT COUNT(f) FROM Faculty f WHERE f.profilePhotoPath IS NOT NULL")
    long countCompletedFaculty();

    long countByRole(Role role);
    long countByRoleAndProfilePhotoPathIsNotNull(Role role);

    long countByRoleAndDepartment(Role role, String department);
    long countByRoleAndDepartmentAndProfilePhotoPathIsNotNull(Role role, String department);
}
