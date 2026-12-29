package com.mapmyjourney.backend.repository;

import com.mapmyjourney.backend.model.PollOption;
import com.mapmyjourney.backend.model.Poll;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repositorio para opciones de votación.
 */
@Repository
public interface PollOptionRepository extends JpaRepository<PollOption, Long> {

    List<PollOption> findByPollId(Long pollId);

    void deleteByPollId(Long pollId);
}
