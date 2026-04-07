package com.faculty.system.controller;

import com.faculty.system.dto.FacultyDTO;
import com.faculty.system.entity.Faculty;
import com.faculty.system.repository.FacultyRepository;
import com.faculty.system.service.FacultyService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.core.Authentication;
import com.faculty.system.security.UserDetailsImpl;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final FacultyRepository facultyRepository;
    private final FacultyService facultyService;

    @PostMapping("/update")
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, Object> data, Authentication auth) {
        System.out.println("DATA RECEIVED: " + data);
        try {
            UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
            Long facultyId = userDetails.getId();

            Faculty faculty = facultyRepository.findById(facultyId)
                .orElseThrow(() -> new RuntimeException("Faculty not found"));

            faculty.setName((String) data.get("name"));
            faculty.setDepartment((String) data.get("department"));
            faculty.setDesignation((String) data.get("designation"));
            faculty.setPhone((String) data.get("phone"));
            faculty.setAbout((String) data.get("about"));

            facultyRepository.saveAndFlush(faculty);

            // Fetch complete DTO using the service to ensure all derived fields are updated
            FacultyDTO updatedDto = facultyService.getFacultyProfile(facultyId);
            return ResponseEntity.ok(updatedDto);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Update failed");
        }
    }

    @PostMapping("/upload-photo")
    public ResponseEntity<?> uploadPhoto(
            @RequestParam("file") MultipartFile file,
            Authentication auth) {

        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body("File is empty");
            }

            UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
            Long facultyId = userDetails.getId();

            Faculty faculty = facultyRepository.findById(facultyId)
                    .orElseThrow(() -> new RuntimeException("Faculty not found"));

            String fileName = System.currentTimeMillis() + "_" + file.getOriginalFilename();
            Path uploadPath = Paths.get("uploads");

            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            Path filePath = uploadPath.resolve(fileName);
            Files.write(filePath, file.getBytes());

            String dbPath = "/uploads/" + fileName;

            faculty.setProfilePhotoPath(dbPath);
            facultyRepository.save(faculty);

            return ResponseEntity.ok(Map.of("url", dbPath));

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Upload failed");
        }
    }
}
