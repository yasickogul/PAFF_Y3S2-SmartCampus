package com.smartcampus.model;

import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.CompoundIndexes;
import org.springframework.data.mongodb.core.mapping.DBRef;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Document(collection = "bookings")
@CompoundIndexes({
    @CompoundIndex(name = "resource_date_idx", def = "{'resourceId': 1, 'bookingDate': 1, 'status': 1}")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Booking {

    @Id
    private String id;

    // Store IDs for efficient querying
    private String userId;
    private String resourceId;
    private String reviewedById;

    // Store full objects for response serialization
    @DBRef(lazy = true)
    private User user;

    @DBRef(lazy = true)
    private Resource resource;

    @DBRef(lazy = true)
    private User reviewedBy;

    private LocalDate bookingDate;
    private String startTime;   // "HH:mm"
    private String endTime;     // "HH:mm"

    private String purpose;
    private Integer expectedAttendees;

    @Builder.Default
    private BookingStatus status = BookingStatus.PENDING;

    private String reviewReason;

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    public enum BookingStatus {
        PENDING, APPROVED, REJECTED, CANCELLED
    }
}
