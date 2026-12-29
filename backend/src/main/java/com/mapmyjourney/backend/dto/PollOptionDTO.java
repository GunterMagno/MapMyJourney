package com.mapmyjourney.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO para representar una opción de votación.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PollOptionDTO {

    private Long id;
    private Long pollId;
    private String text;
    private Integer voteCount;
    private boolean userSelected;
}
