package com.mapmyjourney.backend.controller;

import com.mapmyjourney.backend.dto.PollDTO;
import com.mapmyjourney.backend.dto.PollCreateRequestDTO;
import com.mapmyjourney.backend.dto.PollVoteRequestDTO;
import com.mapmyjourney.backend.service.PollService;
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
 * Controlador REST para gestionar votaciones de viaje.
 */
@RestController
@RequestMapping("/trips/{tripId}/polls")
@RequiredArgsConstructor
@Tag(name = "Polls", description = "API de gestión de votaciones de viaje")
public class PollController {

    private final PollService pollService;
    private final UserService userService;

    /**
     * Obtiene todas las votaciones de un viaje.
     */
    @GetMapping
    @PreAuthorize("hasRole('USER')")
    @Operation(summary = "Listar votaciones del viaje")
    @ApiResponse(responseCode = "200", description = "Lista de votaciones")
    public ResponseEntity<List<PollDTO>> getPolls(
            @Parameter(description = "ID del viaje", example = "1")
            @PathVariable Long tripId) {
        Long userId = extractUserIdFromContext();
        List<PollDTO> polls = pollService.getPollsByTrip(tripId, userId);
        return ResponseEntity.ok(polls);
    }

    /**
     * Obtiene una votación por ID.
     */
    @GetMapping("/{pollId}")
    @PreAuthorize("hasRole('USER')")
    @Operation(summary = "Obtener votación por ID")
    @ApiResponse(responseCode = "200", description = "Votación encontrada")
    @ApiResponse(responseCode = "404", description = "Votación no encontrada")
    public ResponseEntity<PollDTO> getPoll(
            @Parameter(description = "ID del viaje", example = "1")
            @PathVariable Long tripId,
            @Parameter(description = "ID de la votación", example = "5")
            @PathVariable Long pollId) {
        Long userId = extractUserIdFromContext();
        PollDTO poll = pollService.getPollById(pollId, userId);
        return ResponseEntity.ok(poll);
    }

    /**
     * Crea una nueva votación de viaje.
     */
    @PostMapping
    @PreAuthorize("hasRole('USER')")
    @Operation(summary = "Crear votación de viaje")
    @ApiResponse(responseCode = "201", description = "Votación creada exitosamente")
    @ApiResponse(responseCode = "400", description = "Datos inválidos")
    public ResponseEntity<PollDTO> createPoll(
            @Parameter(description = "ID del viaje", example = "1")
            @PathVariable Long tripId,
            @Valid @RequestBody PollCreateRequestDTO request) {
        Long userId = extractUserIdFromContext();
        PollDTO poll = pollService.createPoll(tripId, request, userId);
        return ResponseEntity.status(201).body(poll);
    }

    /**
     * Registra un voto en una votación.
     */
    @PostMapping("/{pollId}/vote")
    @PreAuthorize("hasRole('USER')")
    @Operation(summary = "Votar en una votación")
    @ApiResponse(responseCode = "200", description = "Voto registrado")
    @ApiResponse(responseCode = "400", description = "Ya votó o votación cerrada")
    public ResponseEntity<PollDTO> vote(
            @Parameter(description = "ID del viaje", example = "1")
            @PathVariable Long tripId,
            @Parameter(description = "ID de la votación", example = "5")
            @PathVariable Long pollId,
            @Valid @RequestBody PollVoteRequestDTO request) {
        Long userId = extractUserIdFromContext();
        PollDTO poll = pollService.vote(pollId, request, userId);
        return ResponseEntity.ok(poll);
    }

    /**
     * Cierra una votación (solo el creador).
     */
    @PutMapping("/{pollId}/close")
    @PreAuthorize("hasRole('USER')")
    @Operation(summary = "Cerrar votación")
    @ApiResponse(responseCode = "204", description = "Votación cerrada")
    public ResponseEntity<Void> closePoll(
            @Parameter(description = "ID de la votación", example = "5")
            @PathVariable Long pollId) {
        Long userId = extractUserIdFromContext();
        pollService.closePoll(pollId, userId);
        return ResponseEntity.noContent().build();
    }

    /**
     * Elimina una votación (solo el creador).
     */
    @DeleteMapping("/{pollId}")
    @PreAuthorize("hasRole('USER')")
    @Operation(summary = "Eliminar votación")
    @ApiResponse(responseCode = "204", description = "Votación eliminada")
    public ResponseEntity<Void> deletePoll(
            @Parameter(description = "ID de la votación", example = "5")
            @PathVariable Long pollId) {
        Long userId = extractUserIdFromContext();
        pollService.deletePoll(pollId, userId);
        return ResponseEntity.noContent().build();
    }

    private Long extractUserIdFromContext() {
        String email = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getName();
        return userService.getUserIdByEmail(email);
    }
}
