package com.mapmyjourney.backend.controller;

import com.mapmyjourney.backend.dto.ShareTripResponseDTO;
import com.mapmyjourney.backend.service.ShareService;
import com.mapmyjourney.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.Parameter;

/**
 * Controlador REST para compartir viajes y gestionar invitaciones.
 */
@RestController
@RequestMapping("/trips/{tripId}/share")
@RequiredArgsConstructor
@Tag(name = "Share", description = "API de compartir viajes e invitaciones")
public class ShareController {

    private final ShareService shareService;
    private final UserService userService;

    /**
     * Obtiene información para compartir un viaje (código y URL).
     */
    @GetMapping
    @PreAuthorize("hasRole('USER')")
    @Operation(summary = "Obtener información de compartir viaje")
    @ApiResponse(responseCode = "200", description = "Información de compartir")
    public ResponseEntity<ShareTripResponseDTO> getShareInfo(
            @Parameter(description = "ID del viaje", example = "1")
            @PathVariable Long tripId) {
        Long userId = extractUserIdFromContext();
        ShareTripResponseDTO shareInfo = shareService.getShareInfo(tripId, userId);
        return ResponseEntity.ok(shareInfo);
    }

    /**
     * Une a un usuario a un viaje usando el código de invitación.
     */
    @PostMapping("/join/{tripCode}")
    @PreAuthorize("hasRole('USER')")
    @Operation(summary = "Unirse a un viaje por código de invitación")
    @ApiResponse(responseCode = "200", description = "Usuario unido al viaje")
    @ApiResponse(responseCode = "404", description = "Código inválido")
    public ResponseEntity<Void> joinTripByCode(
            @Parameter(description = "Código de invitación", example = "ABC123XY")
            @PathVariable String tripCode) {
        Long userId = extractUserIdFromContext();
        shareService.joinTripByCode(tripCode, userId);
        return ResponseEntity.ok().build();
    }

    private Long extractUserIdFromContext() {
        String email = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getName();
        return userService.getUserIdByEmail(email);
    }
}
