package com.kizzez.repository;

import com.kizzez.entity.Reservation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {
    
    List<Reservation> findByReservationDateOrderByReservationTimeAsc(LocalDate reservationDate);
    
    List<Reservation> findByStatusOrderByCreatedAtDesc(String status);
    
    List<Reservation> findByReservationDateBetweenOrderByReservationDateAscReservationTimeAsc(
        LocalDate startDate, LocalDate endDate);
    
    Long countByReservationDate(LocalDate date);
    
    Page<Reservation> findByCustomerNameContainingIgnoreCase(String customerName, Pageable pageable);
    
    Long countByStatusAndReservationDateGreaterThanEqual(String status, LocalDate date);
    
    List<Reservation> findByReservationDateAndReservationTime(LocalDate date, LocalTime time);
    
    List<Reservation> findByReservationDate(LocalDate date);
}