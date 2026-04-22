package com.smartcampus.model;

import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.mapping.DBRef;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "tickets")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Ticket {

    @Id
    private String id;

    private String userId;
    private String resourceId;
    private String assignedToId;

    @DBRef(lazy = true)
    private User user;

    @DBRef(lazy = true)
    private Resource resource;

    @DBRef(lazy = true)
    private User assignedTo;

    private String location;
    private TicketCategory category;
    private String description;
    private TicketPriority priority;

    @Builder.Default
    private TicketStatus status = TicketStatus.OPEN;

    private String contactDetails;
    private String rejectReason;
    private String resolutionNotes;

    @Builder.Default
    private List<TicketAttachment> attachments = new ArrayList<>();

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    public enum TicketCategory {
        ELECTRICAL, PLUMBING, IT_EQUIPMENT, FURNITURE, CLEANING, SECURITY, OTHER
    }

    public enum TicketPriority {
        LOW, MEDIUM, HIGH, CRITICAL
    }

    public enum TicketStatus {
        OPEN, IN_PROGRESS, RESOLVED, CLOSED, REJECTED
    }
}
