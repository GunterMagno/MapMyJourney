package com.mapmyjourney.backend.controller;

import com.mapmyjourney.backend.dto.DocumentDTO;
import com.mapmyjourney.backend.dto.DocumentCreateRequestDTO;
import com.mapmyjourney.backend.service.DocumentService;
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
import org.springframework.security.core.Authentication;

import java.util.List;

/**
 * Controlador REST para gestionar documentos de viaje.
 */
@RestController
@RequestMapping("/trips/{tripId}/documents")
@RequiredArgsConstructor
@Tag(name = "Documents", description = "API de gestión de documentos de viaje")
public class DocumentController {

    private final DocumentService documentService;
    private final UserService userService;

    /**
     * Obtiene todos los documentos de un viaje.
     */
    @GetMapping
    @PreAuthorize("hasRole('USER')")
    @Operation(summary = "Listar documentos del viaje")
    @ApiResponse(responseCode = "200", description = "Lista de documentos")
    public ResponseEntity<List<DocumentDTO>> getDocuments(
            @Parameter(description = "ID del viaje", example = "1")
            @PathVariable Long tripId) {
        List<DocumentDTO> documents = documentService.getDocumentsByTrip(tripId);
        return ResponseEntity.ok(documents);
    }

    /**
     * Obtiene un documento por ID.
     */
    @GetMapping("/{documentId}")
    @PreAuthorize("hasRole('USER')")
    @Operation(summary = "Obtener documento por ID")
    @ApiResponse(responseCode = "200", description = "Documento encontrado")
    @ApiResponse(responseCode = "404", description = "Documento no encontrado")
    public ResponseEntity<DocumentDTO> getDocument(
            @Parameter(description = "ID del viaje", example = "1")
            @PathVariable Long tripId,
            @Parameter(description = "ID del documento", example = "5")
            @PathVariable Long documentId) {
        DocumentDTO document = documentService.getDocumentById(documentId);
        return ResponseEntity.ok(document);
    }

    /**
     * Crea un nuevo documento de viaje.
     */
    @PostMapping
    @PreAuthorize("hasRole('USER')")
    @Operation(summary = "Crear documento de viaje")
    @ApiResponse(responseCode = "201", description = "Documento creado exitosamente")
    @ApiResponse(responseCode = "400", description = "Datos inválidos")
    public ResponseEntity<DocumentDTO> createDocument(
            @Parameter(description = "ID del viaje", example = "1")
            @PathVariable Long tripId,
            @Valid @RequestBody DocumentCreateRequestDTO request) {
        Long userId = extractUserIdFromContext();
        DocumentDTO document = documentService.createDocument(tripId, request, userId);
        return ResponseEntity.status(201).body(document);
    }

    /**
     * Actualiza la información del archivo de un documento (después de subirlo).
     */
    @PutMapping("/{documentId}/file")
    @PreAuthorize("hasRole('USER')")
    @Operation(summary = "Actualizar archivo de documento")
    @ApiResponse(responseCode = "200", description = "Archivo actualizado")
    public ResponseEntity<DocumentDTO> updateDocumentFile(
            @Parameter(description = "ID del documento", example = "5")
            @PathVariable Long documentId,
            @RequestParam String fileUrl,
            @RequestParam Long fileSize,
            @RequestParam String mimeType) {
        DocumentDTO document = documentService.updateDocumentFile(documentId, fileUrl, fileSize, mimeType);
        return ResponseEntity.ok(document);
    }

    /**
     * Elimina un documento de viaje.
     */
    @DeleteMapping("/{documentId}")
    @PreAuthorize("hasRole('USER')")
    @Operation(summary = "Eliminar documento de viaje")
    @ApiResponse(responseCode = "204", description = "Documento eliminado")
    public ResponseEntity<Void> deleteDocument(
            @Parameter(description = "ID del documento", example = "5")
            @PathVariable Long documentId) {
        Long userId = extractUserIdFromContext();
        documentService.deleteDocument(documentId, userId);
        return ResponseEntity.noContent().build();
    }

    private Long extractUserIdFromContext() {
        Authentication authentication = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        return userService.getUserIdByEmail(email);
    }
}
