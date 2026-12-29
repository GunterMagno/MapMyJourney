package com.mapmyjourney.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

/**
 * Entidad que representa una votación o encuesta dentro de un viaje.
 * Permite a los miembros del viaje votar sobre diferentes opciones.
 */
@Entity
@Table(name = "polls", indexes = {
    @Index(name = "idx_poll_trip_id", columnList = "trip_id"),
    @Index(name = "idx_poll_is_closed", columnList = "is_closed")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Poll {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "polls_id_gen")
    @SequenceGenerator(name = "polls_id_gen", sequenceName = "polls_id_seq", allocationSize = 1)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "trip_id", nullable = false)
    private Trip trip;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "created_by_user_id", nullable = false)
    private User createdBy;

    @NotBlank(message = "La pregunta es obligatoria")
    @Size(min = 1, max = 500, message = "La pregunta debe tener entre 1 y 500 caracteres")
    @Column(nullable = false)
    private String question;

    @Column(nullable = false)
    @Builder.Default
    private boolean isClosed = false;

    @Column(nullable = false)
    @Builder.Default
    private boolean multipleSelection = false;

    @Column(nullable = false, updatable = false)
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(nullable = false)
    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    @Builder.Default
    @OneToMany(mappedBy = "poll", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<PollOption> options = new HashSet<>();

    @Builder.Default
    @OneToMany(mappedBy = "poll", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<PollVote> votes = new HashSet<>();

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
