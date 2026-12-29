package com.mapmyjourney.backend.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO para crear un nuevo documento de viaje.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DocumentCreateRequestDTO {

    @NotBlank(message = "El nombre del documento es obligatorio")
    @Size(min = 1, max = 255, message = "El nombre debe tener entre 1 y 255 caracteres")
    private String name;

    @Size(max = 500, message = "La descripción no puede superar 500 caracteres")
    private String description;

    @NotBlank(message = "El tipo de documento es obligatorio")
    private String type; // RECEIPT, INVOICE, BOOKING, PASSPORT, OTHER
}
