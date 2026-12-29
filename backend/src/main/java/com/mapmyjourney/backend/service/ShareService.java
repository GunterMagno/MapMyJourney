package com.mapmyjourney.backend.service;

import com.mapmyjourney.backend.dto.ShareTripResponseDTO;
import com.mapmyjourney.backend.exception.ResourceNotFoundException;
import com.mapmyjourney.backend.exception.ValidationException;
import com.mapmyjourney.backend.model.Trip;
import com.mapmyjourney.backend.model.TripMember;
import com.mapmyjourney.backend.model.User;
import com.mapmyjourney.backend.model.enums.TripMemberRole;
import com.mapmyjourney.backend.repository.TripMemberRepository;
import com.mapmyjourney.backend.repository.TripRepository;
import com.mapmyjourney.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

/**
 * Servicio para compartir viajes y gestionar invitaciones.
 */
@Service
@RequiredArgsConstructor
public class ShareService {

    private final TripRepository tripRepository;
    private final TripMemberRepository tripMemberRepository;
    private final UserRepository userRepository;

    @Value("${app.frontend.url:http://localhost:4200}")
    private String frontendUrl;

    /**
     * Obtiene información para compartir un viaje (código y URL).
     */
    @Transactional(readOnly = true)
    public ShareTripResponseDTO getShareInfo(Long tripId, Long userId) {
        Trip trip = tripRepository.findById(tripId)
            .orElseThrow(() -> new ResourceNotFoundException("Viaje no encontrado"));

        // Verificar que el usuario es miembro del viaje
        boolean isMember = tripMemberRepository.findByTripIdAndUserId(tripId, userId)
            .map(member -> member.getRole() == TripMemberRole.OWNER || member.getRole() == TripMemberRole.PARTICIPANT)
            .orElse(false);

        if (!isMember) {
            throw new ValidationException("No eres miembro de este viaje");
        }

        String shareUrl = frontendUrl + "/trips/join/" + trip.getTripCode();

        return ShareTripResponseDTO.builder()
            .tripCode(trip.getTripCode())
            .shareUrl(shareUrl)
            .tripTitle(trip.getTitle())
            .tripDestination(trip.getDestination())
            .build();
    }

    /**
     * Une a un usuario a un viaje usando el código de invitación.
     */
    @Transactional
    public Trip joinTripByCode(String tripCode, Long userId) {
        Trip trip = tripRepository.findByTripCode(tripCode)
            .orElseThrow(() -> new ResourceNotFoundException("Código de invitación inválido"));

        Optional<User> userOptional = userRepository.findById(userId);
        if (!userOptional.isPresent()) {
            throw new ResourceNotFoundException("Usuario no encontrado");
        }
        User user = userOptional.get();

        // Verificar que no sea miembro ya
        boolean alreadyMember = tripMemberRepository.findByTripIdAndUserId(trip.getId(), userId).isPresent();
        if (alreadyMember) {
            throw new ValidationException("Ya eres miembro de este viaje");
        }

        TripMember member = new TripMember();
        member.setTrip(trip);
        member.setUser(user);
        member.setRole(TripMemberRole.PARTICIPANT);

        tripMemberRepository.save(member);
        return trip;
    }
}
