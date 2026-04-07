package com.faculty.system.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import com.faculty.system.security.UserDetailsImpl;

import com.faculty.system.entity.Faculty;
import com.faculty.system.entity.FacultyAchievement;
import com.faculty.system.entity.SystemLog;
import com.faculty.system.repository.FacultyAchievementRepository;
import com.faculty.system.repository.FacultyRepository;
import com.faculty.system.repository.SystemLogRepository;
import com.faculty.system.service.FacultyService;
import com.faculty.system.service.FileStorageService;

import java.io.IOException;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping({"/api/achievements", "/api/achievement"})
@RequiredArgsConstructor
public class AchievementController {

    private final FacultyAchievementRepository achievementRepository;
    private final FacultyRepository facultyRepository;
    private final FacultyService facultyService;
    private final FileStorageService fileStorageService;
    private final SystemLogRepository systemLogRepository;

    @GetMapping("/my")
    public ResponseEntity<List<FacultyAchievement>> getMyAchievements(Authentication auth) {
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
        Long facultyId = userDetails.getId();
        
        facultyService.getFacultyProfile(facultyId); // Ensure faculty existence
        return ResponseEntity.ok(achievementRepository.findByFacultyId(facultyId));
    }

    @PostMapping("/upload")
    public ResponseEntity<Map<String, Object>> uploadAchievement(
            @RequestParam("type") String type,
            @RequestParam("title") String title,
            @RequestParam(value = "date", required = false) String date,
            @RequestParam("file") MultipartFile file,
            Authentication auth) {
        
        Map<String, Object> response = new HashMap<>();
        
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
        Long facultyId = userDetails.getId();

        Faculty faculty = facultyRepository.findById(facultyId)
                .orElseThrow(() -> new RuntimeException("Faculty not found"));

        System.out.println("Saving for facultyId: " + facultyId);
        
        FacultyAchievement achievement = new FacultyAchievement();
        achievement.setFaculty(faculty);
        achievement.setType(type);
        achievement.setTitle(title);
        
        try {
            if (date != null && !date.trim().isEmpty()) {
                achievement.setDate(LocalDate.parse(date));
            } else {
                achievement.setDate(LocalDate.now());
            }
        } catch (Exception e) {
            achievement.setDate(LocalDate.now());
        }

        if (file != null && !file.isEmpty()) {
            try {
                String fileName = fileStorageService.storeFile(file);
                achievement.setCertificateUrl(fileName);
            } catch (IOException e) {
                response.put("status", "error");
                response.put("message", "Could not store file: " + e.getMessage());
                return ResponseEntity.internalServerError().body(response);
            }
        }

        System.out.println("Data: " + achievement);
        FacultyAchievement saved = achievementRepository.save(achievement);
        
        // Recalculate Research Score
        facultyService.calculateResearchScore(facultyId);

        systemLogRepository.save(SystemLog.builder()
                .userEmail(faculty.getEmail())
                .action("ACHIEVEMENT_UPLOADED")
                .details("Faculty uploaded achievement: " + saved.getTitle())
                .timestamp(LocalDateTime.now())
                .build());

        response.put("status", "success");
        response.put("message", "Achievement uploaded successfully");
        response.put("data", saved);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/save")
    public ResponseEntity<?> saveAchievement(
        @RequestParam("file") MultipartFile file,
        @RequestParam("title") String title,
        @RequestParam(value="description", required=false) String description,
        @RequestParam("date") String date,
        Authentication auth
    ) {
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
        Long facultyId = userDetails.getId();
        System.out.println("DATA RECEIVED: " + title + ", " + facultyId);
        try {
            String fileName = System.currentTimeMillis() + "_" + file.getOriginalFilename();

            Path path = Paths.get("uploads/" + fileName);
            Files.createDirectories(path.getParent());
            Files.write(path, file.getBytes());

            Faculty faculty = facultyRepository.findById(facultyId)
                .orElseThrow(() -> new RuntimeException("Faculty not found"));

            FacultyAchievement a = new FacultyAchievement();
            a.setFaculty(faculty);
            a.setTitle(title);
            a.setType(description != null ? description : "GENERAL");
            try {
                a.setDate(LocalDate.parse(date));
            } catch (Exception e) {
                a.setDate(LocalDate.now());
            }
            a.setCertificateUrl(fileName); // Matches entity field name or path

            achievementRepository.save(a);
            
            // Recalculate Research Score
            facultyService.calculateResearchScore(facultyId);

            return ResponseEntity.ok("Saved");
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Error saving achievement");
        }
    }
}
