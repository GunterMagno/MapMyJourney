package com.mapmyjourney.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

/**
 * DTO para representar una votación en las respuestas de la API.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PollDTO {

    private Long id;
    private Long tripId;
    private Long createdById;
    private String createdByName;
    private String question;
    private boolean isClosed;
    private boolean multipleSelection;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<PollOptionDTO> options;
    private Integer totalVotes;
    private boolean userHasVoted;
}
