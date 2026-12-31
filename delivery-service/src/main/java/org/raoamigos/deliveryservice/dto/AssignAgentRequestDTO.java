package org.raoamigos.deliveryservice.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/** Body of PUT /deliveries/{trackingNumber}/assign */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AssignAgentRequestDTO {

    @NotNull(message = "agentId is required")
    private Long agentId;

    /** Display-name snapshot stored on the delivery; optional. */
    private String agentName;
}
