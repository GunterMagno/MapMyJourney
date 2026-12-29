package com.mapmyjourney.backend.repository;

import com.mapmyjourney.backend.model.Document;
import com.mapmyjourney.backend.model.Trip;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repositorio para documentos de viaje.
 */
@Repository
public interface DocumentRepository extends JpaRepository<Document, Long>, JpaSpecificationExecutor<Document> {

    List<Document> findByTripId(Long tripId);

    List<Document> findByTripIdAndType(Long tripId, String type);

    List<Document> findByUploadedById(Long userId);

    boolean existsByTripIdAndName(Long tripId, String name);
}
