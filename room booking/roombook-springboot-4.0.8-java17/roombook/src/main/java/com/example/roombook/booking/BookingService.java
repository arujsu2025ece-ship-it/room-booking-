package com.example.roombook.booking;

import com.example.roombook.employee.Employee;
import com.example.roombook.employee.EmployeeRepository;
import com.example.roombook.exception.BookingConflictException;
import com.example.roombook.exception.ResourceNotFoundException;
import com.example.roombook.room.Room;
import com.example.roombook.room.RoomRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;

@Service
@Transactional
public class BookingService {

    private final BookingRepository bookingRepository;
    private final RoomRepository roomRepository;
    private final EmployeeRepository employeeRepository;

    public BookingService(
            BookingRepository bookingRepository,
            RoomRepository roomRepository,
            EmployeeRepository employeeRepository) {
        this.bookingRepository = bookingRepository;
        this.roomRepository = roomRepository;
        this.employeeRepository = employeeRepository;
    }

    @Transactional(readOnly = true)
    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Booking getBookingById(Long id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + id));
    }

    public Booking createBooking(Long roomId, Long employeeId, LocalDate date,
                                 LocalTime startTime, LocalTime endTime) {

        validateTimeRange(date, startTime, endTime);

        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + roomId));

        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + employeeId));

        List<Booking> existingBookings = bookingRepository.findBookingsForRoomAndDate(
                roomId, date, BookingStatus.CONFIRMED
        );

        boolean conflict = existingBookings.stream()
                .anyMatch(existing -> timesOverlap(
                        existing.getStartTime(),
                        existing.getEndTime(),
                        startTime,
                        endTime
                ));

        if (conflict) {
            throw new BookingConflictException(
                    "Room is already booked for the selected date and time."
            );
        }

        Booking booking = new Booking();
        booking.setRoom(room);
        booking.setEmployee(employee);
        booking.setBookingDate(date);
        booking.setStartTime(startTime);
        booking.setEndTime(endTime);
        booking.setStatus(BookingStatus.CONFIRMED);
        booking.setCheckedIn(false);

        return bookingRepository.save(booking);
    }

    public Booking cancelBooking(Long id) {
        Booking booking = getBookingById(id);

        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new IllegalArgumentException("Only confirmed bookings can be cancelled.");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        return bookingRepository.save(booking);
    }

    public Booking checkIn(Long id) {
        Booking booking = getBookingById(id);

        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new IllegalArgumentException("Only confirmed bookings can be checked in.");
        }

        if (LocalDateTime.now().isBefore(
                LocalDateTime.of(booking.getBookingDate(), booking.getStartTime()))) {
            throw new IllegalArgumentException("Check-in is available only after the booking start time.");
        }

        if (LocalDateTime.now().isAfter(
                LocalDateTime.of(booking.getBookingDate(), booking.getStartTime()).plusMinutes(10))) {
            throw new IllegalArgumentException("Check-in window has expired.");
        }

        booking.setCheckedIn(true);
        return bookingRepository.save(booking);
    }

    /**
     * Runs every minute and releases confirmed bookings where the employee
     * has not checked in within 10 minutes after the start time.
     */
    @Scheduled(fixedRate = 60000)
    public void releaseNoShowBookings() {
        LocalDate today = LocalDate.now(ZoneId.systemDefault());
        LocalDateTime now = LocalDateTime.now(ZoneId.systemDefault());

        List<Booking> bookings = bookingRepository.findByStatusAndBookingDateLessThanEqual(
                BookingStatus.CONFIRMED, today
        );

        for (Booking booking : bookings) {
            LocalDateTime deadline = LocalDateTime.of(
                    booking.getBookingDate(),
                    booking.getStartTime()
            ).plusMinutes(10);

            if (!booking.isCheckedIn() && now.isAfter(deadline)) {
                booking.setStatus(BookingStatus.RELEASED);
                bookingRepository.save(booking);
            }
        }
    }

    private void validateTimeRange(LocalDate date, LocalTime startTime, LocalTime endTime) {
        if (date == null || startTime == null || endTime == null) {
            throw new IllegalArgumentException("Date, start time and end time are required.");
        }

        if (!startTime.isBefore(endTime)) {
            throw new IllegalArgumentException("Start time must be before end time.");
        }
    }

    private boolean timesOverlap(
            LocalTime existingStart,
            LocalTime existingEnd,
            LocalTime newStart,
            LocalTime newEnd) {

        return existingStart.isBefore(newEnd)
                && existingEnd.isAfter(newStart);
    }
}
