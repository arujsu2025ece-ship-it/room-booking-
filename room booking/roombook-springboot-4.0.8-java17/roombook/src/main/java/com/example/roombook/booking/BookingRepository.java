package com.example.roombook.booking;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    @Query("""
            SELECT b FROM Booking b
            WHERE b.room.id = :roomId
              AND b.bookingDate = :bookingDate
              AND b.status = :status
            ORDER BY b.startTime
            """)
    List<Booking> findBookingsForRoomAndDate(
            @Param("roomId") Long roomId,
            @Param("bookingDate") LocalDate bookingDate,
            @Param("status") BookingStatus status
    );

    List<Booking> findByStatusAndBookingDateLessThanEqual(
            BookingStatus status,
            LocalDate date
    );
}
