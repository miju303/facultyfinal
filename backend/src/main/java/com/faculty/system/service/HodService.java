package com.faculty.system.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.faculty.system.dto.FacultyDTO;
import com.faculty.system.entity.Faculty;
import com.faculty.system.entity.Notification;
import com.faculty.system.entity.Reminder;
import com.faculty.system.entity.User;
import com.faculty.system.repository.FacultyRepository;
import com.faculty.system.repository.NotificationRepository;
import com.faculty.system.repository.ReminderRepository;
import com.faculty.system.repository.UserRepository;
import com.faculty.system.enums.Role;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.Collections;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class HodService {

    private final UserRepository userRepository;
    private final FacultyRepository facultyRepository;
    private final ReminderRepository reminderRepository;
    private final NotificationRepository notificationRepository;
    private final FacultyService facultyService;

    public Map<String, Object> getDashboardStats(String department) {
        long total;
        long completed;
        
        if (department == null || department.isEmpty() || department.equals("Department")) {
            total = facultyRepository.countTotalFaculty();
            completed = facultyRepository.countCompletedFaculty();
        } else {
            total = facultyRepository.countByRoleAndDepartment(Role.FACULTY, department);
            completed = facultyRepository.countByRoleAndDepartmentAndProfilePhotoPathIsNotNull(Role.FACULTY, department);
        }

        System.out.println("Total: " + total);
        System.out.println("Completed: " + completed);
        
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalFaculty", total);
        stats.put("completed", completed);
        stats.put("pending", total - completed);
        
        return stats;
    }

    public List<FacultyDTO> getFacultyList(String department) {
        String dept = (department == null) ? "" : department;
        List<User> list = userRepository.findByRoleAndDepartment("FACULTY", dept);
        if (list == null) return Collections.emptyList();

        return list.stream()
                .map(u -> facultyService.getFacultyProfile(u.getId()))
                .collect(Collectors.toList());
    }

    @Transactional
    public void sendReminder(Long facultyId, String message) {
        if (facultyId == null) {
            throw new RuntimeException("Faculty ID is required");
        }
        
        Faculty faculty = facultyRepository.findById(facultyId)
                .orElseThrow(() -> new RuntimeException("Data not found"));

        Reminder reminder = Reminder.builder()
                .faculty(faculty)
                .message(message != null ? message : "Please update your profile.")
                .status("PENDING")
                .createdDate(LocalDateTime.now())
                .build();
        
        reminderRepository.save(reminder);

        Notification notification = Notification.builder()
                .faculty(faculty)
                .message("New Reminder: " + (message != null ? message : "Update profile"))
                .type("REMINDER")
                .timestamp(LocalDateTime.now())
                .isRead(false)
                .build();
        notificationRepository.save(notification);
    }
}
