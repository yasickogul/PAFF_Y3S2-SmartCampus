package com.smartcampus.controller;

import com.smartcampus.model.Comment;
import com.smartcampus.model.User;
import com.smartcampus.service.TicketService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/comments")
@RequiredArgsConstructor
public class CommentController {

    private final TicketService ticketService;

    @PatchMapping("/{id}")
    public ResponseEntity<Comment> edit(@PathVariable String id,
                                        @RequestBody Map<String, String> body,
                                        @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ticketService.editComment(id, user, body.get("content")));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id,
                                       @AuthenticationPrincipal User user) {
        ticketService.deleteComment(id, user);
        return ResponseEntity.noContent().build();
    }
}
