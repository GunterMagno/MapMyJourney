package com.mapmyjourney.backend.repository;

import com.mapmyjourney.backend.model.Poll;
import com.mapmyjourney.backend.model.Trip;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repositorio para votaciones de viaje.
 */
@Repository
public interface PollRepository extends JpaRepository<Poll, Long>, JpaSpecificationExecutor<Poll> {

    List<Poll> findByTripId(Long tripId);

    List<Poll> findByTripIdAndIsClosed(Long tripId, boolean isClosed);

    boolean existsByTripIdAndCreatedById(Long tripId, Long userId);
}
