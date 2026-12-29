package com.mapmyjourney.backend.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * DTO para crear una nueva votación de viaje.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PollCreateRequestDTO {

    @NotBlank(message = "La pregunta es obligatoria")
    @Size(min = 1, max = 500, message = "La pregunta debe tener entre 1 y 500 caracteres")
    private String question;

    @Size(min = 2, message = "Debe haber al menos 2 opciones")
    @NotNull(message = "Las opciones son obligatorias")
    private List<String> options;

    @Builder.Default
    private boolean multipleSelection = false;
}
