package org.raoamigos.deliveryservice.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import org.raoamigos.deliveryservice.entity.FeedbackType;

/**
 * Support submission body. Identity (user id, email, role) always comes from
 * the gateway headers, never from this body; customerName is only an optional
 * display-name snapshot the portal may send from the signed-in profile.
 */
@Data
public class FeedbackRequestDTO {

    @NotNull(message = "Type is required (FEEDBACK or ISSUE)")
    private FeedbackType type;

    @Min(value = 1, message = "Rating must be between 1 and 5")
    @Max(value = 5, message = "Rating must be between 1 and 5")
    private Integer rating;

    @NotBlank(message = "Subject is required")
    @Size(min = 3, max = 120, message = "Subject must be between 3 and 120 characters")
    private String subject;

    @NotBlank(message = "Message is required")
    @Size(min = 5, max = 2000, message = "Message must be between 5 and 2000 characters")
    private String message;

    @Size(max = 32, message = "Tracking number must be at most 32 characters")
    private String trackingNumber;

    @Size(max = 120, message = "Customer name must be at most 120 characters")
    private String customerName;
}
