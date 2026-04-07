package com.faculty.system.controller;
 
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.core.Authentication;
import com.faculty.system.security.UserDetailsImpl;
 
import com.faculty.system.dto.FacultyDTO;
import com.faculty.system.entity.Faculty;
import com.faculty.system.repository.FacultyRepository;
import com.faculty.system.service.FacultyService;
 
import java.io.IOException;
import java.util.Map;
import java.util.HashMap;
 
@RestController
@RequestMapping("/api/faculty")
@RequiredArgsConstructor
public class FacultyController {
 
    private final FacultyService facultyService;
    private final FacultyRepository facultyRepository;
    private final com.faculty.system.service.FileStorageService fileStorageService;
 
    private Faculty getFaculty(Authentication auth) {
        String email = auth.getName();
        return facultyRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Faculty not found for email: " + email));
    }
 
    @GetMapping("/{id}")
    public ResponseEntity<FacultyDTO> getProfileById(@PathVariable(required = false) Long id, Authentication auth) {
        if (id == null) {
            com.faculty.system.security.UserDetailsImpl userDetails = (com.faculty.system.security.UserDetailsImpl) auth.getPrincipal();
            id = userDetails.getId();
        }
        return ResponseEntity.ok(facultyService.getFacultyProfile(id));
    }
 
    @GetMapping({"/me", "/my-profile"})
    public ResponseEntity<FacultyDTO> getProfile(Authentication auth) {
        com.faculty.system.security.UserDetailsImpl userDetails = (com.faculty.system.security.UserDetailsImpl) auth.getPrincipal();
        return ResponseEntity.ok(facultyService.getFacultyProfile(userDetails.getId()));
    }
 
    @PutMapping("/update")
    public ResponseEntity<FacultyDTO> updateProfile(@RequestBody FacultyDTO dto, Authentication auth) {
        Faculty faculty = getFaculty(auth);
        return ResponseEntity.ok(facultyService.updateFacultyProfile(faculty.getId(), dto));
    }
 
    @GetMapping("/all")
    public ResponseEntity<?> getAllFaculty() {
        System.out.println("Faculty count: " + facultyRepository.findAll().size());
        return ResponseEntity.ok(facultyRepository.findAll());
    }

    @GetMapping("/by-department/{dept}")
    public ResponseEntity<?> getByDepartment(@PathVariable String dept) {
        return ResponseEntity.ok(facultyRepository.findByDepartment(dept));
    }

    @PostMapping("/add")
    public ResponseEntity<?> addFaculty(@RequestBody Faculty faculty) {
        faculty.setReminderSent(false);
        return ResponseEntity.ok(facultyRepository.save(faculty));
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> deleteFaculty(@PathVariable Long id) {
        facultyRepository.deleteById(id);
        return ResponseEntity.ok("Deleted successfully");
    }

    @PostMapping("/upload")
    public ResponseEntity<Map<String, Object>> uploadFile(
            @RequestParam("file") MultipartFile file,
            Authentication auth) throws IOException {
        
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
        Long facultyId = userDetails.getId();
        
        Faculty faculty = facultyRepository.findById(facultyId)
            .orElseThrow(() -> new RuntimeException("Faculty not found for ID: " + facultyId));
            
        String fileName = fileStorageService.storeFile(file);
        
        // Save permanently to the actual Faculty Profile explicitly!
        String filePath = "/uploads/" + fileName;
        faculty.setProfilePhotoPath(filePath);
        facultyRepository.save(faculty);
        
        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("message", "File uploaded successfully");
        response.put("url", filePath);
        return ResponseEntity.ok(response);
    }
}
