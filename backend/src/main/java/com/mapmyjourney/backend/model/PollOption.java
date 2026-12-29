package com.mapmyjourney.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.HashSet;
import java.util.Set;

/**
 * Entidad que representa una opción de respuesta en una votación.
 */
@Entity
@Table(name = "poll_options", indexes = {
    @Index(name = "idx_poll_option_poll_id", columnList = "poll_id")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PollOption {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "poll_options_id_gen")
    @SequenceGenerator(name = "poll_options_id_gen", sequenceName = "poll_options_id_seq", allocationSize = 1)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "poll_id", nullable = false)
    private Poll poll;

    @NotBlank(message = "El texto de la opción es obligatorio")
    @Size(min = 1, max = 200, message = "El texto debe tener entre 1 y 200 caracteres")
    @Column(nullable = false)
    private String text;

    @Column(nullable = false)
    @Builder.Default
    private Integer voteCount = 0;

    @Builder.Default
    @OneToMany(mappedBy = "option", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<PollVote> votes = new HashSet<>();
}
