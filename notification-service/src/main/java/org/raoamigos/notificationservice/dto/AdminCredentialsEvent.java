package org.raoamigos.notificationservice.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;


@Data
@NoArgsConstructor
@AllArgsConstructor
public class AdminCredentialsEvent {

    private String email;
    private String username;
    private String rawPassword;
    private String role;

    public AdminCredentialsEvent(String email, String username, String rawPassword) {
        this(email, username, rawPassword, null);
    }
}
