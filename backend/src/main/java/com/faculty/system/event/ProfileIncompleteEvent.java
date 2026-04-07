package com.faculty.system.event;

import lombok.Getter;

@Getter
public class ProfileIncompleteEvent {
    private String email;
    private String missingFields;

    public ProfileIncompleteEvent(String email, String missingFields) {
        this.email = email;
        this.missingFields = missingFields;
    }
}
