package com.mapmyjourney.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Entidad que representa un documento o archivo adjunto de un viaje.
 * Puede ser un recibo, factura, reserva, pasaporte, etc.
 */
@Entity
@Table(name = "documents", indexes = {
    @Index(name = "idx_document_trip_id", columnList = "trip_id"),
    @Index(name = "idx_document_type", columnList = "type")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Document {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "documents_id_gen")
    @SequenceGenerator(name = "documents_id_gen", sequenceName = "documents_id_seq", allocationSize = 1)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "trip_id", nullable = false)
    private Trip trip;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "uploaded_by_user_id", nullable = false)
    private User uploadedBy;

    @NotBlank(message = "El nombre del documento es obligatorio")
    @Size(min = 1, max = 255, message = "El nombre debe tener entre 1 y 255 caracteres")
    @Column(nullable = false)
    private String name;

    @Size(max = 500, message = "La descripción no puede superar 500 caracteres")
    @Column(columnDefinition = "TEXT")
    private String description;

    @NotBlank(message = "El tipo de documento es obligatorio")
    @Column(nullable = false)
    private String type; // RECEIPT, INVOICE, BOOKING, PASSPORT, OTHER

    @NotBlank(message = "La URL del archivo es obligatoria")
    @Column(nullable = false)
    private String fileUrl;

    @Column(nullable = false)
    private Long fileSize; // en bytes

    @NotBlank(message = "El tipo MIME es obligatorio")
    @Column(nullable = false)
    private String mimeType;

    @Column(nullable = false, updatable = false)
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(nullable = false)
    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
