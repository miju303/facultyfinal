package com.faculty.system.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.annotations.CreationTimestamp;

import com.faculty.system.enums.Role;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "faculty")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Faculty {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String password;

    private String phone;
    private String department;
    private String designation;
    
    @Column(columnDefinition = "TEXT")
    private String about;

    @Column(name = "profile_photo_path")
    private String profilePhotoPath;

    @Builder.Default
    @Column(name = "profile_completion")
    private Integer profileCompletion = 0;

    @Column(name = "profile_deadline")
    private java.time.LocalDateTime profileDeadline;

    @Builder.Default
    @Column(name = "reminder_sent")
    private Boolean reminderSent = false;

    @PrePersist
    public void prePersist() {
        if (reminderSent == null) {
            reminderSent = false;
        }
    }

    @Builder.Default
    @Column(name = "research_score")
    private Integer researchScore = 0;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Enumerated(EnumType.STRING)
    private Role role;

    @OneToMany(mappedBy = "faculty", cascade = CascadeType.ALL)
    private List<Certification> certifications;

    @OneToMany(mappedBy = "faculty", cascade = CascadeType.ALL)
    private List<Publication> publications;

    @OneToMany(mappedBy = "faculty", cascade = CascadeType.ALL)
    private List<Project> projects;

    @OneToMany(mappedBy = "faculty", cascade = CascadeType.ALL)
    private List<Patent> patents;

    @OneToMany(mappedBy = "faculty", cascade = CascadeType.ALL)
    private List<Workshop> workshops;

    @OneToMany(mappedBy = "faculty", cascade = CascadeType.ALL)
    private List<Activity> activities;

    @OneToMany(mappedBy = "faculty", cascade = CascadeType.ALL)
    private List<Reminder> reminders;

    @OneToMany(mappedBy = "faculty", cascade = CascadeType.ALL)
    private List<Notification> notifications;

    @OneToMany(mappedBy = "faculty", cascade = CascadeType.ALL)
    private List<FacultyAchievement> achievements;
}
