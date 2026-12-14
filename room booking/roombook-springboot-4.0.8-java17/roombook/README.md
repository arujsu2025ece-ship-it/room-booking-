# RoomBook - Meeting Room Booking System

Spring Boot 4.0.8 + Java 17 + MySQL

## Features

- Room CRUD with capacity, projector and whiteboard
- Employee CRUD
- Create meeting room bookings
- Automatic conflict detection
- Cancel bookings
- Employee check-in
- Automatic no-show release after 10 minutes
- Validation and global exception handling

## Project structure

```text
com.example.roombook
├── room
│   ├── Room.java
│   ├── RoomRepository.java
│   ├── RoomService.java
│   └── RoomController.java
├── employee
│   ├── Employee.java
│   ├── EmployeeRepository.java
│   ├── EmployeeService.java
│   └── EmployeeController.java
├── booking
│   ├── Booking.java
│   ├── BookingStatus.java
│   ├── BookingRepository.java
│   ├── BookingService.java
│   └── BookingController.java
└── exception
    ├── BookingConflictException.java
    ├── ResourceNotFoundException.java
    └── GlobalExceptionHandler.java
```

## Setup

1. Install Java 17.
2. Install MySQL.
3. Create the database:

```sql
CREATE DATABASE roombook;
```

4. Open `src/main/resources/application.properties`.
5. Replace `YOUR_MYSQL_PASSWORD` with your MySQL password.
6. Open the project in IntelliJ IDEA / STS / Eclipse as a Maven project.
7. Run `RoomBookApplication.java`.

## Important API endpoints

### Rooms

```text
GET    /api/rooms
GET    /api/rooms/{id}
POST   /api/rooms
PUT    /api/rooms/{id}
DELETE /api/rooms/{id}
```

Example POST:

```json
{
  "name": "Conference Room A",
  "capacity": 10,
  "projector": true,
  "whiteboard": true
}
```

### Employees

```text
GET    /api/employees
GET    /api/employees/{id}
POST   /api/employees
PUT    /api/employees/{id}
DELETE /api/employees/{id}
```

Example POST:

```json
{
  "name": "John",
  "email": "john@example.com"
}
```

### Bookings

```text
GET    /api/bookings
GET    /api/bookings/{id}
POST   /api/bookings
PUT    /api/bookings/{id}/cancel
PUT    /api/bookings/{id}/check-in
```

Example POST:

```json
{
  "roomId": 1,
  "employeeId": 1,
  "bookingDate": "2026-10-01",
  "startTime": "10:00:00",
  "endTime": "11:00:00"
}
```

## Conflict rule

Two `CONFIRMED` bookings for the same room and date cannot overlap.

Example:

```text
Existing: 10:00 - 11:00
New:      10:30 - 11:30
Result:   409 CONFLICT
```

But:

```text
Existing: 10:00 - 11:00
New:      11:00 - 12:00
Result:   Allowed
```

## No-show rule

The scheduler runs every minute. If a confirmed booking has not been checked in within 10 minutes after its start time, its status changes to `RELEASED`.

## Notes

- This project intentionally avoids Lombok so it can run without installing an additional IDE plugin.
- `spring.jpa.hibernate.ddl-auto=update` creates/updates the tables automatically.
