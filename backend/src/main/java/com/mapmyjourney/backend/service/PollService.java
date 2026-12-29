package com.mapmyjourney.backend.service;

import com.mapmyjourney.backend.dto.PollDTO;
import com.mapmyjourney.backend.dto.PollOptionDTO;
import com.mapmyjourney.backend.dto.PollCreateRequestDTO;
import com.mapmyjourney.backend.dto.PollVoteRequestDTO;
import com.mapmyjourney.backend.exception.ResourceNotFoundException;
import com.mapmyjourney.backend.exception.ValidationException;
import com.mapmyjourney.backend.model.Poll;
import com.mapmyjourney.backend.model.PollOption;
import com.mapmyjourney.backend.model.PollVote;
import com.mapmyjourney.backend.model.Trip;
import com.mapmyjourney.backend.model.User;
import com.mapmyjourney.backend.repository.PollRepository;
import com.mapmyjourney.backend.repository.PollOptionRepository;
import com.mapmyjourney.backend.repository.PollVoteRepository;
import com.mapmyjourney.backend.repository.TripRepository;
import com.mapmyjourney.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Servicio para gestionar votaciones de viaje.
 */
@Service
@RequiredArgsConstructor
public class PollService {

    private final PollRepository pollRepository;
    private final PollOptionRepository pollOptionRepository;
    private final PollVoteRepository pollVoteRepository;
    private final TripRepository tripRepository;
    private final UserRepository userRepository;

    /**
     * Obtiene todas las votaciones de un viaje.
     */
    @Transactional(readOnly = true)
    public List<PollDTO> getPollsByTrip(Long tripId, Long currentUserId) {
        List<Poll> polls = pollRepository.findByTripId(tripId);
        return polls.stream()
            .map(poll -> mapToDTO(poll, currentUserId))
            .collect(Collectors.toList());
    }

    /**
     * Obtiene una votación por ID con sus opciones y votos.
     */
    @Transactional(readOnly = true)
    public PollDTO getPollById(Long pollId, Long currentUserId) {
        Poll poll = pollRepository.findById(pollId)
            .orElseThrow(() -> new ResourceNotFoundException("Votación no encontrada"));
        return mapToDTO(poll, currentUserId);
    }

    /**
     * Crea una nueva votación de viaje.
     */
    @Transactional
    public PollDTO createPoll(Long tripId, PollCreateRequestDTO request, Long userId) {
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

        Poll poll = new Poll();
        poll.setTrip(trip);
        poll.setCreatedBy(user);
        poll.setQuestion(request.getQuestion());
        poll.setMultipleSelection(request.isMultipleSelection());

        Poll savedPoll = pollRepository.save(poll);

        // Crear opciones
        for (String optionText : request.getOptions()) {
            PollOption option = new PollOption();
            option.setPoll(savedPoll);
            option.setText(optionText);
            pollOptionRepository.save(option);
        }

        return getPollById(savedPoll.getId(), userId);
    }

    /**
     * Registra un voto en una votación.
     */
    @Transactional
    public PollDTO vote(Long pollId, PollVoteRequestDTO request, Long userId) {
        Poll poll = pollRepository.findById(pollId)
            .orElseThrow(() -> new ResourceNotFoundException("Votación no encontrada"));

        if (poll.isClosed()) {
            throw new ValidationException("Esta votación ya está cerrada");
        }

        Optional<User> userOptional = userRepository.findById(userId);
        if (!userOptional.isPresent()) {
            throw new ResourceNotFoundException("Usuario no encontrado");
        }
        User user = userOptional.get();

        // Verificar si el usuario ya votó (si no es múltiples selección)
        if (!poll.isMultipleSelection()) {
            List<PollVote> existingVotes = pollVoteRepository.findByPollIdAndUserId(pollId, userId);
            if (!existingVotes.isEmpty()) {
                throw new ValidationException("Ya has votado en esta votación");
            }
        }

        PollOption option = pollOptionRepository.findById(request.getOptionId())
            .orElseThrow(() -> new ResourceNotFoundException("Opción no encontrada"));

        if (!option.getPoll().getId().equals(pollId)) {
            throw new ValidationException("La opción no pertenece a esta votación");
        }

        // Crear voto
        PollVote vote = new PollVote();
        vote.setPoll(poll);
        vote.setOption(option);
        vote.setUser(user);
        pollVoteRepository.save(vote);

        // Actualizar contador de votos de la opción
        option.setVoteCount(option.getVoteCount() + 1);
        pollOptionRepository.save(option);

        return getPollById(pollId, userId);
    }

    /**
     * Cierra una votación (solo el creador puede hacerlo).
     */
    @Transactional
    public void closePoll(Long pollId, Long userId) {
        Poll poll = pollRepository.findById(pollId)
            .orElseThrow(() -> new ResourceNotFoundException("Votación no encontrada"));

        if (!poll.getCreatedBy().getId().equals(userId)) {
            throw new ValidationException("Solo el creador de la votación puede cerrarla");
        }

        poll.setClosed(true);
        pollRepository.save(poll);
    }

    /**
     * Elimina una votación (solo el creador puede hacerlo).
     */
    @Transactional
    public void deletePoll(Long pollId, Long userId) {
        Poll poll = pollRepository.findById(pollId)
            .orElseThrow(() -> new ResourceNotFoundException("Votación no encontrada"));

        if (!poll.getCreatedBy().getId().equals(userId)) {
            throw new ValidationException("Solo el creador de la votación puede eliminarla");
        }

        pollRepository.delete(poll);
    }

    /**
     * Mapea Poll a PollDTO.
     */
    private PollDTO mapToDTO(Poll poll, Long currentUserId) {
        List<PollOptionDTO> options = poll.getOptions().stream()
            .map(option -> {
                boolean userSelected = false;
                if (currentUserId != null) {
                    userSelected = poll.getVotes().stream()
                        .anyMatch(vote -> vote.getOption().getId().equals(option.getId())
                            && vote.getUser().getId().equals(currentUserId));
                }
                return PollOptionDTO.builder()
                    .id(option.getId())
                    .pollId(poll.getId())
                    .text(option.getText())
                    .voteCount(option.getVoteCount())
                    .userSelected(userSelected)
                    .build();
            })
            .collect(Collectors.toList());

        Integer totalVotes = poll.getVotes().size();
        boolean userHasVoted = false;
        if (currentUserId != null) {
            userHasVoted = poll.getVotes().stream()
                .anyMatch(vote -> vote.getUser().getId().equals(currentUserId));
        }

        return PollDTO.builder()
            .id(poll.getId())
            .tripId(poll.getTrip().getId())
            .createdById(poll.getCreatedBy().getId())
            .createdByName(poll.getCreatedBy().getName())
            .question(poll.getQuestion())
            .isClosed(poll.isClosed())
            .multipleSelection(poll.isMultipleSelection())
            .createdAt(poll.getCreatedAt())
            .updatedAt(poll.getUpdatedAt())
            .options(options)
            .totalVotes(totalVotes)
            .userHasVoted(userHasVoted)
            .build();
    }
}
