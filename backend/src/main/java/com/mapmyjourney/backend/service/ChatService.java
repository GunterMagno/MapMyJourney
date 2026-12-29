package com.mapmyjourney.backend.service;

import com.mapmyjourney.backend.dto.ChatMessageDTO;
import com.mapmyjourney.backend.dto.ChatMessageCreateRequestDTO;
import com.mapmyjourney.backend.exception.ResourceNotFoundException;
import com.mapmyjourney.backend.model.ChatMessage;
import com.mapmyjourney.backend.model.Trip;
import com.mapmyjourney.backend.model.User;
import com.mapmyjourney.backend.repository.ChatMessageRepository;
import com.mapmyjourney.backend.repository.TripRepository;
import com.mapmyjourney.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import java.security.SecurityException;

/**
 * Servicio para gestionar mensajes de chat de viaje.
 */
@Service
@RequiredArgsConstructor
public class ChatService {

    private final ChatMessageRepository chatMessageRepository;
    private final TripRepository tripRepository;
    private final UserRepository userRepository;

    /**
     * Obtiene los mensajes de chat de un viaje (últimos 100).
     */
    @Transactional(readOnly = true)
    public List<ChatMessageDTO> getChatMessages(Long tripId) {
        List<ChatMessage> messages = chatMessageRepository.findByTripIdAndDeletedFalseOrderByCreatedAtAsc(tripId);
        return messages.stream()
            .map(this::mapToDTO)
            .collect(Collectors.toList());
    }

    /**
     * Crea un nuevo mensaje de chat.
     */
    @Transactional
    public ChatMessageDTO createMessage(Long tripId, ChatMessageCreateRequestDTO request, Long userId) {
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

        ChatMessage message = new ChatMessage();
        message.setTrip(trip);
        message.setSender(user);
        message.setContent(request.getContent());

        ChatMessage savedMessage = chatMessageRepository.save(message);
        return mapToDTO(savedMessage);
    }

    /**
     * Edita un mensaje de chat (solo el remitente puede editarlo).
     */
    @Transactional
    public ChatMessageDTO editMessage(Long messageId, String newContent, Long userId) {
        ChatMessage message = chatMessageRepository.findById(messageId)
            .orElseThrow(() -> new ResourceNotFoundException("Mensaje no encontrado"));

        if (!message.getSender().getId().equals(userId)) {
            throw new SecurityException("No tienes permisos para editar este mensaje");
        }

        message.setContent(newContent);
        message.setEdited(true);
        ChatMessage savedMessage = chatMessageRepository.save(message);
        return mapToDTO(savedMessage);
    }

    /**
     * Elimina un mensaje de chat (solo el remitente puede eliminarlo, soft delete).
     */
    @Transactional
    public void deleteMessage(Long messageId, Long userId) {
        ChatMessage message = chatMessageRepository.findById(messageId)
            .orElseThrow(() -> new ResourceNotFoundException("Mensaje no encontrado"));

        if (!message.getSender().getId().equals(userId)) {
            throw new SecurityException("No tienes permisos para eliminar este mensaje");
        }

        message.setDeleted(true);
        chatMessageRepository.save(message);
    }

    /**
     * Mapea ChatMessage a ChatMessageDTO.
     */
    private ChatMessageDTO mapToDTO(ChatMessage message) {
        return ChatMessageDTO.builder()
            .id(message.getId())
            .tripId(message.getTrip().getId())
            .senderId(message.getSender().getId())
            .senderName(message.getSender().getName())
            .senderAvatar(null) // TODO: agregar avatar al usuario
            .content(message.getContent())
            .createdAt(message.getCreatedAt())
            .edited(message.isEdited())
            .deleted(message.isDeleted())
            .build();
    }
}
