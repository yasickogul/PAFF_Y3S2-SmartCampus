package com.smartcampus.model;

import lombok.*;

import java.time.DayOfWeek;

/**
 * Embedded document inside Resource — no @Document needed.
 * Stored as a nested array inside the resources collection.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AvailabilityWindow {
    private DayOfWeek dayOfWeek;
    private String startTime;   // "HH:mm"
    private String endTime;     // "HH:mm"
}
