package com.faculty.system.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import com.faculty.system.security.UserDetailsImpl;
import org.springframework.web.bind.annotation.*;

import com.faculty.system.entity.Faculty;
import com.faculty.system.entity.MonthlyActivity;
import com.faculty.system.repository.FacultyRepository;
import com.faculty.system.repository.MonthlyActivityRepository;
import com.faculty.system.service.FacultyService;

import java.util.List;
import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/activities")
@RequiredArgsConstructor
public class MonthlyActivityController {

    private final MonthlyActivityRepository activityRepository;
    private final FacultyRepository facultyRepository;
    private final FacultyService facultyService;

    @GetMapping("/{id}")
    public ResponseEntity<List<com.faculty.system.entity.MonthlyActivity>> getActivitiesById(@PathVariable Long id) {
        return ResponseEntity.ok(activityRepository.findByFacultyId(id));
    }

    @GetMapping("/my")
    public ResponseEntity<List<MonthlyActivity>> getMyActivities(Authentication auth) {
        com.faculty.system.security.UserDetailsImpl userDetails = (com.faculty.system.security.UserDetailsImpl) auth.getPrincipal();
        facultyService.getFacultyProfile(userDetails.getId());
        
        String email = auth.getName();
        Faculty faculty = facultyRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Faculty not found"));
        return ResponseEntity.ok(activityRepository.findByFacultyId(faculty.getId()));
    }

    @PostMapping("/update")
    public ResponseEntity<Map<String, Object>> updateActivity(@RequestBody Map<String, Object> payload, Authentication auth) {
        System.out.println("DATA RECEIVED: " + payload);
        return processActivity(payload, auth);
    }

    @PostMapping("/add")
    public ResponseEntity<Map<String, Object>> addActivity(@RequestBody Map<String, Object> payload, Authentication auth) {
        System.out.println("DATA RECEIVED: " + payload);
        return processActivity(payload, auth);
    }

    @PostMapping("/save")
    public ResponseEntity<Map<String, Object>> saveActivity(@RequestBody Map<String, Object> payload, Authentication auth) {
        System.out.println("DATA RECEIVED: " + payload);
        return processActivity(payload, auth);
    }

    private ResponseEntity<Map<String, Object>> processActivity(Map<String, Object> payload, Authentication auth) {
        Map<String, Object> response = new HashMap<>();
        
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
        Long facultyId = userDetails.getId();
        
        // Only allow specifying a different facultyId if the user is HOD or ADMIN
        if (payload.get("facultyId") != null) {
            String role = userDetails.getRole();
            if ("HOD".equalsIgnoreCase(role) || "ADMIN".equalsIgnoreCase(role)) {
                facultyId = Long.valueOf(payload.get("facultyId").toString());
            }
        }

        Faculty faculty = facultyRepository.findById(facultyId)
                .orElseThrow(() -> new RuntimeException("Faculty not found"));

        String month = (String) payload.get("month");
        Integer year = (Integer) payload.get("year");

        MonthlyActivity existing = activityRepository.findByFacultyIdAndMonthAndYear(
            faculty.getId(), month, year
        ).orElse(new MonthlyActivity());

        existing.setFaculty(faculty);
        existing.setMonth(month);
        existing.setYear(year);
        existing.setFdp((Integer) payload.getOrDefault("fdp", 0));
        existing.setWorkshop((Integer) payload.getOrDefault("workshop", 0));
        existing.setPaper((Integer) payload.getOrDefault("paper", 0));
        existing.setEventConduct((Integer) payload.getOrDefault("eventConduct", 0));
        existing.setHackathon((Integer) payload.getOrDefault("hackathon", 0));
        existing.setPatent((Integer) payload.getOrDefault("patent", 0));

        System.out.println("Saving for facultyId: " + facultyId);
        System.out.println("Data: " + existing);

        MonthlyActivity savedActivity = activityRepository.save(existing);

        response.put("status", "success");
        response.put("message", "Activity saved successfully");
        response.put("data", savedActivity);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/all")
    public ResponseEntity<List<MonthlyActivity>> getAllActivities() {
        return ResponseEntity.ok(activityRepository.findAll());
    }
}
