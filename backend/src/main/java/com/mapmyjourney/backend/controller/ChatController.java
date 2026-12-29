package com.mapmyjourney.backend.controller;

import com.mapmyjourney.backend.dto.ChatMessageDTO;
import com.mapmyjourney.backend.dto.ChatMessageCreateRequestDTO;
import com.mapmyjourney.backend.service.ChatService;
import com.mapmyjourney.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.parameters.RequestBody;
import jakarta.validation.Valid;

import java.util.List;

/**
 * Controlador REST para gestionar el chat de viaje.
 */
@RestController
@RequestMapping("/trips/{tripId}/chat")
@RequiredArgsConstructor
@Tag(name = "Chat", description = "API de gestión de chat de viaje")
public class ChatController {

    private final ChatService chatService;
    private final UserService userService;

    /**
     * Obtiene los mensajes de chat de un viaje.
     */
    @GetMapping
    @PreAuthorize("hasRole('USER')")
    @Operation(summary = "Obtener mensajes de chat del viaje")
    @ApiResponse(responseCode = "200", description = "Lista de mensajes")
    public ResponseEntity<List<ChatMessageDTO>> getMessages(
            @Parameter(description = "ID del viaje", example = "1")
            @PathVariable Long tripId) {
        List<ChatMessageDTO> messages = chatService.getChatMessages(tripId);
        return ResponseEntity.ok(messages);
    }

    /**
     * Crea un nuevo mensaje de chat.
     */
    @PostMapping
    @PreAuthorize("hasRole('USER')")
    @Operation(summary = "Enviar mensaje de chat")
    @ApiResponse(responseCode = "201", description = "Mensaje enviado")
    @ApiResponse(responseCode = "400", description = "Datos inválidos")
    public ResponseEntity<ChatMessageDTO> sendMessage(
            @Parameter(description = "ID del viaje", example = "1")
            @PathVariable Long tripId,
            @Valid @RequestBody ChatMessageCreateRequestDTO request) {
        Long userId = extractUserIdFromContext();
        ChatMessageDTO message = chatService.createMessage(tripId, request, userId);
        return ResponseEntity.status(201).body(message);
    }

    /**
     * Edita un mensaje de chat.
     */
    @PutMapping("/{messageId}")
    @PreAuthorize("hasRole('USER')")
    @Operation(summary = "Editar mensaje de chat")
    @ApiResponse(responseCode = "200", description = "Mensaje editado")
    public ResponseEntity<ChatMessageDTO> editMessage(
            @Parameter(description = "ID del mensaje", example = "5")
            @PathVariable Long messageId,
            @RequestParam String content) {
        Long userId = extractUserIdFromContext();
        ChatMessageDTO message = chatService.editMessage(messageId, content, userId);
        return ResponseEntity.ok(message);
    }

    /**
     * Elimina un mensaje de chat.
     */
    @DeleteMapping("/{messageId}")
    @PreAuthorize("hasRole('USER')")
    @Operation(summary = "Eliminar mensaje de chat")
    @ApiResponse(responseCode = "204", description = "Mensaje eliminado")
    public ResponseEntity<Void> deleteMessage(
            @Parameter(description = "ID del mensaje", example = "5")
            @PathVariable Long messageId) {
        Long userId = extractUserIdFromContext();
        chatService.deleteMessage(messageId, userId);
        return ResponseEntity.noContent().build();
    }

    private Long extractUserIdFromContext() {
        String email = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getName();
        return userService.getUserIdByEmail(email);
    }
}
