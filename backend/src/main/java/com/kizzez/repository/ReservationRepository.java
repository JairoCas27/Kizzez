package com.kizzez.repository;

import com.kizzez.entity.Reservation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {
    
    List<Reservation> findByReservationDateOrderByReservationTimeAsc(LocalDate reservationDate);
    
    List<Reservation> findByStatusOrderByCreatedAtDesc(String status);
    
    @Query("SELECT r FROM Reservation r WHERE r.reservationDate BETWEEN :startDate AND :endDate ORDER BY r.reservationDate, r.reservationTime")
    List<Reservation> findByDateRange(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);
    
    @Query("SELECT COUNT(r) FROM Reservation r WHERE r.reservationDate = :date")
    Long countByReservationDate(@Param("date") LocalDate date);
    
    @Query("SELECT r FROM Reservation r WHERE r.customerName LIKE %:customerName%")
    Page<Reservation> findByCustomerName(@Param("customerName") String customerName, Pageable pageable);
    
    @Query("SELECT COUNT(r) FROM Reservation r WHERE r.status = 'PENDING' AND r.reservationDate >= CURRENT_DATE")
    Long countPendingReservations();
    
    @Query("SELECT r FROM Reservation r WHERE r.reservationDate = :date AND r.reservationTime = :time")
    List<Reservation> findByDateAndTime(@Param("date") LocalDate date, @Param("time") LocalDateTime time);
}