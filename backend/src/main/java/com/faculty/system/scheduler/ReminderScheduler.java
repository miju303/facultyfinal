package com.faculty.system.scheduler;

import com.faculty.system.entity.Faculty;
import com.faculty.system.event.ProfileIncompleteEvent;
import com.faculty.system.repository.FacultyRepository;
import com.faculty.system.service.FacultyService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class ReminderScheduler {

    private final FacultyRepository facultyRepository;
    private final FacultyService facultyService;
    private final ApplicationEventPublisher applicationEventPublisher;

    @Scheduled(fixedRate = 10000) // 10 sec check for test mode
    public void checkDeadlines() {
        log.info("Running scheduled deadline check at {}", LocalDateTime.now());

        List<Faculty> faculties = facultyRepository.findAll();

        for (Faculty f : faculties) {
            // STEP 5: SAFETY CHECK
            if (f.getProfileDeadline() == null) continue;

            log.info("Checking faculty: " + f.getEmail());

            if (LocalDateTime.now().isAfter(f.getProfileDeadline())) {

                boolean completed = facultyService.isProfileComplete(f);

                // FIX: Null-Safe check for Boolean wrapper
                if (!completed && Boolean.FALSE.equals(f.getReminderSent())) {

                    String missingFields = "";
                    if (f.getName() == null) missingFields += "Name, ";
                    if (f.getDepartment() == null) missingFields += "Department, ";
                    if (f.getDesignation() == null) missingFields += "Designation, ";
                    if (f.getProfilePhotoPath() == null) missingFields += "Profile Photo, ";

                    if (missingFields.endsWith(", ")) {
                        missingFields = missingFields.substring(0, missingFields.length() - 2);
                    }

                    log.info("Deadline crossed for: " + f.getEmail());

                    applicationEventPublisher.publishEvent(
                        new ProfileIncompleteEvent(f.getEmail(), missingFields)
                    );

                    f.setReminderSent(true);
                    facultyRepository.save(f);
                    log.info("Spam prevention triggered: reminderSent=true for " + f.getEmail());
                }
            }
        }
    }
}
