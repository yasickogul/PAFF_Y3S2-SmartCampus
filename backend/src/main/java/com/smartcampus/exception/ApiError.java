package com.smartcampus.exception;

import lombok.Data;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;
import java.util.Map;

@Data @AllArgsConstructor
public class ApiError {
    private int status;
    private String message;
    private LocalDateTime timestamp;
    private Map<String, String> validationErrors;

    public ApiError(int status, String message, LocalDateTime timestamp) {
        this.status = status; this.message = message; this.timestamp = timestamp;
    }
}
