package com.faculty.system.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import com.faculty.system.entity.User;
import com.faculty.system.repository.UserRepository;
import com.faculty.system.service.HodService;

import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/hod")
@RequiredArgsConstructor
public class HodController {
    private final HodService hodService;
    private final UserRepository userRepository;
    private final com.faculty.system.repository.FacultyRepository facultyRepository;

    private String getAuthenticatedUserDepartment(Authentication auth) {
        if (auth == null) return "";
        return userRepository.findByEmail(auth.getName())
                .map(User::getDepartment)
                .orElse("");
    }

    @GetMapping("/my/dashboard")
    public ResponseEntity<?> getMyDashboard(Authentication auth) {
        String department = getAuthenticatedUserDepartment(auth);
        return ResponseEntity.ok(hodService.getDashboardStats(department));
    }

    @GetMapping("/dashboard-stats")
    public ResponseEntity<?> getDashboardStats(Authentication auth) {
        String department = getAuthenticatedUserDepartment(auth);
        return ResponseEntity.ok(hodService.getDashboardStats(department));
    }

    @GetMapping("/my/faculties")
    public ResponseEntity<?> getMyFaculties(Authentication auth) {
        String department = getAuthenticatedUserDepartment(auth);
        return ResponseEntity.ok(hodService.getFacultyList(department));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<?> getDashboard(@RequestParam(required = false) String department, Authentication auth) {
        if (department == null || department.isEmpty()) {
            department = getAuthenticatedUserDepartment(auth);
        }
        return ResponseEntity.ok(hodService.getDashboardStats(department));
    }

    @GetMapping("/faculties")
    public ResponseEntity<?> getFaculties(@RequestParam(required = false) String department, Authentication auth) {
        if (department == null || department.isEmpty()) {
            department = getAuthenticatedUserDepartment(auth);
        }
        return ResponseEntity.ok(hodService.getFacultyList(department));
    }

    @GetMapping("/faculty-status")
    public ResponseEntity<?> getFacultyStatus(@RequestParam(required = false) String department, Authentication auth) {
        if (department == null || department.isEmpty()) {
            department = getAuthenticatedUserDepartment(auth);
        }
        return ResponseEntity.ok(hodService.getDashboardStats(department));
    }

    @PostMapping("/send-reminder")
    public ResponseEntity<?> sendReminder(@RequestParam("id") Long id, @RequestParam("message") String message) {
        hodService.sendReminder(id, message);
        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("message", "Reminder sent successfully");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/dashboard/{department}")
    public ResponseEntity<?> getDashboardByPath(@PathVariable String department) {
        return ResponseEntity.ok(hodService.getDashboardStats(department));
    }

    @GetMapping("/faculties/{department}")
    public ResponseEntity<?> getFacultiesByPath(@PathVariable String department) {
        return ResponseEntity.ok(hodService.getFacultyList(department));
    }

    @GetMapping("/faculty")
    public ResponseEntity<?> getAllFaculty() {
        return ResponseEntity.ok(hodService.getFacultyList(null));
    }

    @PostMapping("/set-deadline")
    public ResponseEntity<?> setDeadline(@RequestBody Map<String, Object> data) {
        Long facultyId = Long.parseLong(data.get("facultyId").toString());

        com.faculty.system.entity.Faculty faculty = facultyRepository.findById(facultyId)
                .orElseThrow(() -> new RuntimeException("Faculty not found"));

        // FIXED 1 HOUR DEADLINE
        java.time.LocalDateTime deadline = java.time.LocalDateTime.now().plusHours(1);
        
        System.out.println("[HOD Controller] Enforcing strict 1-hour deadline for faculty: " + facultyId);

        faculty.setProfileDeadline(deadline);
        faculty.setReminderSent(false); // Reset reminder flag
        facultyRepository.save(faculty);

        System.out.println("[HOD Controller] 1-hour deadline set successfully: " + deadline);
        return ResponseEntity.ok("1-hour deadline set successfully");
    }
}
