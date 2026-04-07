package com.faculty.system.util;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

/**
 * BcryptUtil — One-off utility to generate BCrypt password hashes.
 *
 * Run with:
 *   mvn exec:java -Dexec.mainClass="com.faculty.system.util.BcryptUtil"
 *
 * Then copy the printed hashes and use them in a MySQL UPDATE statement:
 *
 *   UPDATE users SET password = '<printed_hash>' WHERE email = 'admin@youruni.edu';
 *
 * This class is safe to keep in the codebase; it is never called at runtime.
 */
public class BcryptUtil {

    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

        String[] rawPasswords = { "admin123", "hod123", "faculty123" };

        System.out.println("====================================================");
        System.out.println("  BCrypt Password Hashes — Copy into MySQL UPDATE   ");
        System.out.println("====================================================");

        for (String raw : rawPasswords) {
            String hash = encoder.encode(raw);
            System.out.println();
            System.out.println("  Plain:  " + raw);
            System.out.println("  BCrypt: " + hash);
        }

        System.out.println();
        System.out.println("====================================================");
        System.out.println("  Sample SQL (replace emails with actual values):   ");
        System.out.println("====================================================");

        String adminHash  = encoder.encode("admin123");
        String hodHash    = encoder.encode("hod123");
        String facultyHash = encoder.encode("faculty123");

        System.out.println();
        System.out.println("UPDATE users SET password = '" + adminHash   + "' WHERE role = 'ADMIN';");
        System.out.println("UPDATE users SET password = '" + hodHash     + "' WHERE role = 'HOD';");
        System.out.println("UPDATE users SET password = '" + facultyHash + "' WHERE role = 'FACULTY';");
        System.out.println();
        System.out.println("Or target specific emails:");
        System.out.println("UPDATE users SET password = '" + adminHash   + "' WHERE email = 'admin@example.com';");
    }
}
