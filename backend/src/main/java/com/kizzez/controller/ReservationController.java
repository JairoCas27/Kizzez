package com.kizzez.controller;

import com.kizzez.dto.ReservationDto;
import com.kizzez.service.ReservationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/reservations")
@CrossOrigin(origins = "*", maxAge = 3600)
@RequiredArgsConstructor
public class ReservationController {
    
    private final ReservationService reservationService;
    
    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('CAJERO')")
    public ResponseEntity<List<ReservationDto>> getAllReservations() {
        List<ReservationDto> reservations = reservationService.getAllReservations();
        return ResponseEntity.ok(reservations);
    }
    
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CAJERO')")
    public ResponseEntity<ReservationDto> getReservationById(@PathVariable Long id) {
        ReservationDto reservation = reservationService.getReservationById(id);
        return ResponseEntity.ok(reservation);
    }
    
    @PostMapping
    public ResponseEntity<ReservationDto> createReservation(@Valid @RequestBody ReservationDto reservationDto) {
        ReservationDto createdReservation = reservationService.createReservation(reservationDto);
        return ResponseEntity.ok(createdReservation);
    }
    
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CAJERO')")
    public ResponseEntity<ReservationDto> updateReservation(@PathVariable Long id, @Valid @RequestBody ReservationDto reservationDto) {
        ReservationDto updatedReservation = reservationService.updateReservation(id, reservationDto);
        return ResponseEntity.ok(updatedReservation);
    }
    
    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CAJERO')")
    public ResponseEntity<ReservationDto> updateReservationStatus(@PathVariable Long id, @RequestParam String status) {
        ReservationDto updatedReservation = reservationService.updateReservationStatus(id, status);
        return ResponseEntity.ok(updatedReservation);
    }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CAJERO')")
    public ResponseEntity<Void> deleteReservation(@PathVariable Long id) {
        reservationService.deleteReservation(id);
        return ResponseEntity.noContent().build();
    }
    
    @GetMapping("/date/{date}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CAJERO')")
    public ResponseEntity<List<ReservationDto>> getReservationsByDate(@PathVariable LocalDate date) {
        List<ReservationDto> reservations = reservationService.getReservationsByDate(date);
        return ResponseEntity.ok(reservations);
    }
    
    @GetMapping("/status/{status}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CAJERO')")
    public ResponseEntity<List<ReservationDto>> getReservationsByStatus(@PathVariable String status) {
        List<ReservationDto> reservations = reservationService.getReservationsByStatus(status);
        return ResponseEntity.ok(reservations);
    }
    
    @GetMapping("/date-range")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CAJERO')")
    public ResponseEntity<List<ReservationDto>> getReservationsByDateRange(@RequestParam LocalDate startDate, 
                                                                          @RequestParam LocalDate endDate) {
        List<ReservationDto> reservations = reservationService.getReservationsByDateRange(startDate, endDate);
        return ResponseEntity.ok(reservations);
    }
    
    @GetMapping("/count/date/{date}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CAJERO')")
    public ResponseEntity<Long> countReservationsByDate(@PathVariable LocalDate date) {
        Long count = reservationService.countReservationsByDate(date);
        return ResponseEntity.ok(count);
    }
    
    @GetMapping("/count/pending")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CAJERO')")
    public ResponseEntity<Long> countPendingReservations() {
        Long count = reservationService.countPendingReservations();
        return ResponseEntity.ok(count);
    }
}