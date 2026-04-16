package com.smartcampus.model;

import lombok.*;
import org.springframework.data.annotation.CreatedDate;

import java.time.LocalDateTime;

/**
 * Embedded document — stored as an array inside the tickets collection.
 * Max 3 entries per ticket (enforced in TicketService).
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TicketAttachment {
    private String id;
    private String fileName;
    private String filePath;
    private String mimeType;

    @CreatedDate
    private LocalDateTime createdAt;
}
