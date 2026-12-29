package com.mapmyjourney.backend.service;

import com.mapmyjourney.backend.dto.DocumentDTO;
import com.mapmyjourney.backend.dto.DocumentCreateRequestDTO;
import com.mapmyjourney.backend.exception.ResourceNotFoundException;
import com.mapmyjourney.backend.exception.ValidationException;
import com.mapmyjourney.backend.model.Document;
import com.mapmyjourney.backend.model.Trip;
import com.mapmyjourney.backend.model.User;
import com.mapmyjourney.backend.repository.DocumentRepository;
import com.mapmyjourney.backend.repository.TripRepository;
import com.mapmyjourney.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Servicio para gestionar documentos de viaje.
 */
@Service
@RequiredArgsConstructor
public class DocumentService {

    private final DocumentRepository documentRepository;
    private final TripRepository tripRepository;
    private final UserRepository userRepository;

    /**
     * Obtiene todos los documentos de un viaje.
     */
    @Transactional(readOnly = true)
    public List<DocumentDTO> getDocumentsByTrip(Long tripId) {
        List<Document> documents = documentRepository.findByTripId(tripId);
        return documents.stream()
            .map(this::mapToDTO)
            .collect(Collectors.toList());
    }

    /**
     * Obtiene un documento por ID.
     */
    @Transactional(readOnly = true)
    public DocumentDTO getDocumentById(Long documentId) {
        Document document = documentRepository.findById(documentId)
            .orElseThrow(() -> new ResourceNotFoundException("Documento no encontrado"));
        return mapToDTO(document);
    }

    /**
     * Crea un nuevo documento de viaje.
     */
    @Transactional
    public DocumentDTO createDocument(Long tripId, DocumentCreateRequestDTO request, Long userId) {
        Optional<Trip> tripOptional = tripRepository.findById(tripId);
        if (!tripOptional.isPresent()) {
            throw new ResourceNotFoundException("Viaje no encontrado");
        }
        Trip trip = tripOptional.get();

        Optional<User> userOptional = userRepository.findById(userId);
        if (!userOptional.isPresent()) {
            throw new ResourceNotFoundException("Usuario no encontrado");
        }
        User user = userOptional.get();

        Document document = new Document();
        document.setTrip(trip);
        document.setUploadedBy(user);
        document.setName(request.getName());
        document.setDescription(request.getDescription());
        document.setType(request.getType());

        Document savedDocument = documentRepository.save(document);
        return mapToDTO(savedDocument);
    }

    /**
     * Actualiza la URL del archivo y metadatos de un documento (después de subir el archivo).
     */
    @Transactional
    public DocumentDTO updateDocumentFile(Long documentId, String fileUrl, Long fileSize, String mimeType) {
        Document document = documentRepository.findById(documentId)
            .orElseThrow(() -> new ResourceNotFoundException("Documento no encontrado"));
        document.setFileUrl(fileUrl);
        document.setFileSize(fileSize);
        document.setMimeType(mimeType);
        Document savedDocument = documentRepository.save(document);
        return mapToDTO(savedDocument);
    }

    /**
     * Elimina un documento de viaje.
     */
    @Transactional
    public void deleteDocument(Long documentId, Long userId) {
        Document document = documentRepository.findById(documentId)
            .orElseThrow(() -> new ResourceNotFoundException("Documento no encontrado"));

        // Verificar que el usuario sea quien subió el documento o el owner del viaje
        if (!document.getUploadedBy().getId().equals(userId)) {
            throw new ValidationException("No tienes permisos para eliminar este documento");
        }

        documentRepository.delete(document);
    }

    /**
     * Mapea Document a DocumentDTO.
     */
    private DocumentDTO mapToDTO(Document document) {
        return DocumentDTO.builder()
            .id(document.getId())
            .tripId(document.getTrip().getId())
            .uploadedById(document.getUploadedBy().getId())
            .uploadedByName(document.getUploadedBy().getName())
            .name(document.getName())
            .description(document.getDescription())
            .type(document.getType())
            .fileUrl(document.getFileUrl())
            .fileSize(document.getFileSize())
            .mimeType(document.getMimeType())
            .createdAt(document.getCreatedAt())
            .updatedAt(document.getUpdatedAt())
            .build();
    }
}
