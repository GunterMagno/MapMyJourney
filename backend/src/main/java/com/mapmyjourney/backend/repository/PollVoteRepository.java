package com.mapmyjourney.backend.repository;

import com.mapmyjourney.backend.model.PollVote;
import com.mapmyjourney.backend.model.Poll;
import com.mapmyjourney.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repositorio para votos de votación.
 */
@Repository
public interface PollVoteRepository extends JpaRepository<PollVote, Long> {

    List<PollVote> findByPollId(Long pollId);

    List<PollVote> findByPollIdAndUserId(Long pollId, Long userId);

    Optional<PollVote> findByPollIdAndUserIdAndOptionId(Long pollId, Long userId, Long optionId);

    void deleteByPollId(Long pollId);

    @Query("SELECT COUNT(v) FROM PollVote v WHERE v.poll.id = :pollId")
    Long countVotesByPollId(Long pollId);
}
