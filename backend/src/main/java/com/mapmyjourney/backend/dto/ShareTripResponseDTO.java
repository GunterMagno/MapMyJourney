package com.mapmyjourney.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO para respuesta de compartir viaje.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ShareTripResponseDTO {

    private String tripCode;
    private String shareUrl;
    private String tripTitle;
    private String tripDestination;
}
