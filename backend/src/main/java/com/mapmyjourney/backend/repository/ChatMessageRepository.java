package com.mapmyjourney.backend.repository;

import com.mapmyjourney.backend.model.ChatMessage;
import com.mapmyjourney.backend.model.Trip;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repositorio para mensajes de chat de viaje.
 */
@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long>, JpaSpecificationExecutor<ChatMessage> {

    List<ChatMessage> findByTripIdOrderByCreatedAtAsc(Long tripId);

    List<ChatMessage> findByTripIdAndDeletedFalseOrderByCreatedAtAsc(Long tripId);

    void deleteByTripId(Long tripId);
}
