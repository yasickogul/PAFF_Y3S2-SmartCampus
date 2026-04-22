package com.smartcampus.controller;

import com.smartcampus.model.User;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @GetMapping("/me")
    public ResponseEntity<?> me(@AuthenticationPrincipal User user) {
        if (user == null) return ResponseEntity.status(401).body(Map.of("error", "Not authenticated"));
        return ResponseEntity.ok(Map.of(
            "id",     user.getId(),
            "name",   user.getName(),
            "email",  user.getEmail(),
            "role",   user.getRole(),
            "avatar", user.getAvatarUrl() != null ? user.getAvatarUrl() : ""
        ));
    }
}
