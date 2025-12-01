package com.kizzez.service;

import com.kizzez.dto.ReservationDto;
import com.kizzez.entity.Reservation;
import com.kizzez.exception.ResourceNotFoundException;
import com.kizzez.repository.ReservationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReservationService {
    
    private final ReservationRepository reservationRepository;
    
    public List<ReservationDto> getAllReservations() {
        return reservationRepository.findAll().stream()
            .map(this::convertToDto)
            .collect(Collectors.toList());
    }
    
    public ReservationDto getReservationById(Long id) {
        Reservation reservation = reservationRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Reservation not found with id: " + id));
        return convertToDto(reservation);
    }
    
    public ReservationDto createReservation(ReservationDto reservationDto) {
        // Check if there are too many reservations for the same time
        long existingReservations = reservationRepository.findByDateAndTime(
            reservationDto.getReservationDate(), 
            reservationDto.getReservationTime().atDate(reservationDto.getReservationDate())
        ).size();
        
        if (existingReservations >= 5) { // Limit to 5 reservations per time slot
            throw new RuntimeException("Too many reservations for this time slot");
        }
        
        Reservation reservation = new Reservation();
        reservation.setCustomerName(reservationDto.getCustomerName());
        reservation.setCustomerEmail(reservationDto.getCustomerEmail());
        reservation.setCustomerPhone(reservationDto.getCustomerPhone());
        reservation.setReservationDate(reservationDto.getReservationDate());
        reservation.setReservationTime(reservationDto.getReservationTime());
        reservation.setNumberOfGuests(reservationDto.getNumberOfGuests());
        reservation.setSpecialRequests(reservationDto.getSpecialRequests());
        reservation.setStatus("PENDING");
        
        Reservation savedReservation = reservationRepository.save(reservation);
        return convertToDto(savedReservation);
    }
    
    public ReservationDto updateReservation(Long id, ReservationDto reservationDto) {
        Reservation reservation = reservationRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Reservation not found with id: " + id));
        
        reservation.setCustomerName(reservationDto.getCustomerName());
        reservation.setCustomerEmail(reservationDto.getCustomerEmail());
        reservation.setCustomerPhone(reservationDto.getCustomerPhone());
        reservation.setReservationDate(reservationDto.getReservationDate());
        reservation.setReservationTime(reservationDto.getReservationTime());
        reservation.setNumberOfGuests(reservationDto.getNumberOfGuests());
        reservation.setSpecialRequests(reservationDto.getSpecialRequests());
        
        if (reservationDto.getStatus() != null) {
            reservation.setStatus(reservationDto.getStatus());
        }
        
        Reservation updatedReservation = reservationRepository.save(reservation);
        return convertToDto(updatedReservation);
    }
    
    public ReservationDto updateReservationStatus(Long id, String status) {
        Reservation reservation = reservationRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Reservation not found with id: " + id));
        
        reservation.setStatus(status);
        Reservation updatedReservation = reservationRepository.save(reservation);
        
        return convertToDto(updatedReservation);
    }
    
    public void deleteReservation(Long id) {
        if (!reservationRepository.existsById(id)) {
            throw new ResourceNotFoundException("Reservation not found with id: " + id);
        }
        reservationRepository.deleteById(id);
    }
    
    public List<ReservationDto> getReservationsByDate(LocalDate date) {
        return reservationRepository.findByReservationDateOrderByReservationTimeAsc(date).stream()
            .map(this::convertToDto)
            .collect(Collectors.toList());
    }
    
    public List<ReservationDto> getReservationsByStatus(String status) {
        return reservationRepository.findByStatusOrderByCreatedAtDesc(status).stream()
            .map(this::convertToDto)
            .collect(Collectors.toList());
    }
    
    public List<ReservationDto> getReservationsByDateRange(LocalDate startDate, LocalDate endDate) {
        return reservationRepository.findByDateRange(startDate, endDate).stream()
            .map(this::convertToDto)
            .collect(Collectors.toList());
    }
    
    public Long countReservationsByDate(LocalDate date) {
        return reservationRepository.countByReservationDate(date);
    }
    
    public Long countPendingReservations() {
        return reservationRepository.countPendingReservations();
    }
    
    private ReservationDto convertToDto(Reservation reservation) {
        ReservationDto dto = new ReservationDto();
        dto.setId(reservation.getId());
        dto.setCustomerName(reservation.getCustomerName());
        dto.setCustomerEmail(reservation.getCustomerEmail());
        dto.setCustomerPhone(reservation.getCustomerPhone());
        dto.setReservationDate(reservation.getReservationDate());
        dto.setReservationTime(reservation.getReservationTime());
        dto.setNumberOfGuests(reservation.getNumberOfGuests());
        dto.setSpecialRequests(reservation.getSpecialRequests());
        dto.setStatus(reservation.getStatus());
        dto.setCreatedAt(reservation.getCreatedAt());
        return dto;
    }
}