package com.mapmyjourney.backend.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO para registrar un voto en una votación.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PollVoteRequestDTO {

    @NotNull(message = "El ID de la opción es obligatorio")
    private Long optionId;
}
