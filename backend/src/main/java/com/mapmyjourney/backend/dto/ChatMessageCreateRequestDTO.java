package com.mapmyjourney.backend.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO para crear un nuevo mensaje de chat.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatMessageCreateRequestDTO {

    @NotBlank(message = "El contenido del mensaje es obligatorio")
    @Size(min = 1, max = 1000, message = "El mensaje debe tener entre 1 y 1000 caracteres")
    private String content;
}
