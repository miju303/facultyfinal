package com.faculty.system.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.core.Authentication;
import com.faculty.system.security.UserDetailsImpl;

import com.faculty.system.entity.Certification;
import com.faculty.system.entity.Faculty;
import com.faculty.system.entity.Patent;
import com.faculty.system.entity.Project;
import com.faculty.system.entity.Publication;
import com.faculty.system.entity.Workshop;
import com.faculty.system.repository.CertificationRepository;
import com.faculty.system.repository.FacultyRepository;
import com.faculty.system.repository.PatentRepository;
import com.faculty.system.repository.ProjectRepository;
import com.faculty.system.repository.PublicationRepository;
import com.faculty.system.repository.WorkshopRepository;
import com.faculty.system.service.FileStorageService;
import com.faculty.system.service.FacultyService;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
public class DocumentController {

    private final CertificationRepository certificationRepository;
    private final PublicationRepository publicationRepository;
    private final ProjectRepository projectRepository;
    private final PatentRepository patentRepository;
    private final WorkshopRepository workshopRepository;
    private final FacultyRepository facultyRepository;
    private final FileStorageService fileStorageService;
    private final FacultyService facultyService;

    // CERTIFICATIONS
    @GetMapping("/certifications")
    public ResponseEntity<?> getCertifications(Authentication auth) {
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
        Long facultyId = userDetails.getId();
        
        List<Certification> list = certificationRepository.findByFacultyId(facultyId);
        System.out.println("Fetched Certifications for user " + facultyId + ": " + list.size());
        return ResponseEntity.ok(list);
    }

    @PostMapping("/certifications")
    public ResponseEntity<?> uploadCertification(
            @RequestParam("file") MultipartFile file,
            @RequestParam("certificate_name") String name,
            Authentication auth) throws IOException {
        
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
        Long facultyId = userDetails.getId();
        
        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().body("File is required");
        }
        
        System.out.println("Uploading certification: " + file.getOriginalFilename());

        Faculty faculty = facultyRepository.findById(facultyId)
            .orElseThrow(() -> new RuntimeException("Faculty not found"));
        String fileName = fileStorageService.storeFile(file);

        Certification cert = Certification.builder()
                .faculty(faculty)
                .certificateName(name)
                .filePath(fileName)
                .uploadDate(LocalDateTime.now())
                .build();

        certificationRepository.save(cert);
        facultyService.calculateResearchScore(faculty.getId());
        
        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("message", "Certification saved");
        return ResponseEntity.ok(response);
    }

    // PUBLICATIONS
    @GetMapping("/publications")
    public ResponseEntity<?> getPublications(Authentication auth) {
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
        Long facultyId = userDetails.getId();
        
        List<Publication> list = publicationRepository.findByFacultyId(facultyId);
        return ResponseEntity.ok(list);
    }

    @PostMapping("/publications")
    public ResponseEntity<?> uploadPublication(
            @RequestParam("file") MultipartFile file,
            @RequestParam("publication_title") String title,
            Authentication auth) throws IOException {
        
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
        Long facultyId = userDetails.getId();
        
        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().body("File is required");
        }

        System.out.println("Uploading publication: " + file.getOriginalFilename());

        Faculty faculty = facultyRepository.findById(facultyId).orElseThrow(() -> new RuntimeException("Faculty not found"));
        String fileName = fileStorageService.storeFile(file);

        Publication pub = Publication.builder()
                .faculty(faculty)
                .title(title)
                .filePath(fileName)
                .uploadDate(LocalDateTime.now())
                .build();

        publicationRepository.save(pub);
        facultyService.calculateResearchScore(faculty.getId());
        
        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("message", "Publication saved");
        return ResponseEntity.ok(response);
    }

    // PROJECTS
    @GetMapping("/projects")
    public ResponseEntity<?> getProjects(Authentication auth) {
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
        Long facultyId = userDetails.getId();
        
        List<Project> list = projectRepository.findByFacultyId(facultyId);
        return ResponseEntity.ok(list);
    }

    @PostMapping("/projects")
    public ResponseEntity<?> uploadProject(
            @RequestParam("file") MultipartFile file,
            @RequestParam("project_title") String title,
            Authentication auth) throws IOException {
        
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
        Long facultyId = userDetails.getId();
        
        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().body("File is required");
        }

        System.out.println("Uploading project: " + file.getOriginalFilename());

        Faculty faculty = facultyRepository.findById(facultyId).orElseThrow(() -> new RuntimeException("Faculty not found"));
        String fileName = fileStorageService.storeFile(file);

        Project proj = Project.builder()
                .faculty(faculty)
                .projectTitle(title)
                .filePath(fileName)
                .uploadDate(LocalDateTime.now())
                .build();

        projectRepository.save(proj);
        facultyService.calculateResearchScore(faculty.getId());
        
        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("message", "Project saved");
        return ResponseEntity.ok(response);
    }

    // PATENTS
    @GetMapping("/patents")
    public ResponseEntity<?> getPatents(Authentication auth) {
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
        Long facultyId = userDetails.getId();
        
        List<Patent> list = patentRepository.findByFacultyId(facultyId);
        return ResponseEntity.ok(list);
    }

    @PostMapping("/patents")
    public ResponseEntity<?> uploadPatent(
            @RequestParam("file") MultipartFile file,
            @RequestParam("patent_title") String title,
            Authentication auth) throws IOException {
        
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
        Long facultyId = userDetails.getId();
        
        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().body("File is required");
        }

        System.out.println("Uploading patent: " + file.getOriginalFilename());

        Faculty faculty = facultyRepository.findById(facultyId).orElseThrow(() -> new RuntimeException("Faculty not found"));
        String fileName = fileStorageService.storeFile(file);

        Patent patent = Patent.builder()
                .faculty(faculty)
                .title(title)
                .filePath(fileName)
                .createdDate(LocalDateTime.now())
                .build();

        patentRepository.save(patent);
        facultyService.calculateResearchScore(faculty.getId());
        
        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("message", "Patent saved");
        return ResponseEntity.ok(response);
    }

    // WORKSHOPS
    @GetMapping("/workshops")
    public ResponseEntity<?> getWorkshops(Authentication auth) {
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
        Long facultyId = userDetails.getId();
        
        List<Workshop> list = workshopRepository.findByFacultyId(facultyId);
        return ResponseEntity.ok(list);
    }

    @PostMapping("/workshops")
    public ResponseEntity<?> uploadWorkshop(
            @RequestParam("file") MultipartFile file,
            @RequestParam("workshop_name") String name,
            Authentication auth) throws IOException {
        
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
        Long facultyId = userDetails.getId();
        
        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().body("File is required");
        }

        System.out.println("Uploading workshop: " + file.getOriginalFilename());

        Faculty faculty = facultyRepository.findById(facultyId).orElseThrow(() -> new RuntimeException("Faculty not found"));
        String fileName = fileStorageService.storeFile(file);

        Workshop workshop = Workshop.builder()
                .faculty(faculty)
                .title(name)
                .filePath(fileName)
                .createdDate(LocalDateTime.now())
                .build();

        workshopRepository.save(workshop);
        facultyService.calculateResearchScore(faculty.getId());
        
        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("message", "Workshop saved");
        return ResponseEntity.ok(response);
    }
}

