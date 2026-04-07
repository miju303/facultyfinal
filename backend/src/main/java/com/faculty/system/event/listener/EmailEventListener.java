package com.faculty.system.event.listener;

import com.faculty.system.event.ProfileIncompleteEvent;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.event.EventListener;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

import lombok.extern.slf4j.Slf4j;

@Component
@Slf4j
public class EmailEventListener {

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @EventListener
    public void handleProfileIncomplete(ProfileIncompleteEvent event) {
        log.info("Email triggered for: " + event.getEmail());

        if (mailSender == null) {
            log.warn("JavaMailSender not configured. Email skipped for: " + event.getEmail());
            return;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(event.getEmail());
            message.setSubject("URGENT: Profile Update Deadline Exceeded");

            message.setText(
                "Dear Faculty,\n\n" +
                "Your profile update deadline (1 hour) has been exceeded.\n\n" +
                "Missing Fields:\n" + event.getMissingFields() + "\n\n" +
                "Please update immediately to maintain compliance.\n\n" +
                "Regards,\nAdmin"
            );

            mailSender.send(message);
            log.info("Email successfully sent to: " + event.getEmail());
        } catch (Exception e) {
            log.error("Email failed for " + event.getEmail() + ": " + e.getMessage());
        }
    }
}
