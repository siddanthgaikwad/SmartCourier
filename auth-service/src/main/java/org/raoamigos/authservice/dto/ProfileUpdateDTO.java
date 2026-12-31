package org.raoamigos.authservice.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ProfileUpdateDTO {

    @Size(min = 2, max = 100, message = "Display name must be 2-100 characters")
    private String username;

    @Pattern(regexp = "^$|^[+0-9][0-9\\s-]{6,19}$", message = "Enter a valid phone number")
    private String phone;

    @Size(max = 255, message = "Street is too long")
    private String street;

    @Size(max = 100, message = "City is too long")
    private String city;

    @Size(max = 100, message = "State is too long")
    private String state;

    @Pattern(regexp = "^$|^[A-Za-z0-9 -]{3,12}$", message = "Enter a valid PIN/ZIP code")
    private String zipCode;
}
