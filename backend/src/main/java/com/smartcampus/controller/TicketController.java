package com.smartcampus.controller;

import com.smartcampus.model.*;
import com.smartcampus.model.Ticket.TicketStatus;
import com.smartcampus.service.ResourceService;
import com.smartcampus.service.TicketService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tickets")
@RequiredArgsConstructor
public class TicketController {

    private final TicketService ticketService;
    private final ResourceService resourceService;

    @GetMapping("/me")
    public ResponseEntity<List<Ticket>> myTickets(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ticketService.getMyTickets(user.getId()));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','TECHNICIAN')")
    public ResponseEntity<List<Ticket>> allTickets() {
        return ResponseEntity.ok(ticketService.getAllTickets());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Ticket> getById(@PathVariable String id) {
        return ResponseEntity.ok(ticketService.getById(id));
    }

    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<Ticket> create(
        @RequestPart("ticket") Ticket ticket,
        @RequestPart(value = "files", required = false) List<MultipartFile> files,
        @AuthenticationPrincipal User user
    ) throws IOException {
        ticket.setUser(user);
        if (ticket.getResource() != null && ticket.getResource().getId() != null) {
            ticket.setResource(resourceService.getById(ticket.getResource().getId()));
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(ticketService.create(ticket, files));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN','TECHNICIAN')")
    public ResponseEntity<Ticket> updateStatus(@PathVariable String id,
                                               @RequestBody Map<String, String> body,
                                               @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ticketService.updateStatus(
            id,
            TicketStatus.valueOf(body.get("status")),
            body.get("resolutionNotes"),
            body.get("rejectReason")
        ));
    }

    @PatchMapping("/{id}/assign")
    @PreAuthorize("hasAnyRole('ADMIN','TECHNICIAN')")
    public ResponseEntity<Ticket> assign(@PathVariable String id,
                                         @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ticketService.assign(id, user));
    }

    @GetMapping("/{id}/comments")
    public ResponseEntity<List<Comment>> getComments(@PathVariable String id) {
        return ResponseEntity.ok(ticketService.getComments(id));
    }

    @PostMapping("/{id}/comments")
    public ResponseEntity<Comment> addComment(@PathVariable String id,
                                              @RequestBody Map<String, String> body,
                                              @AuthenticationPrincipal User user) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ticketService.addComment(id, user, body.get("content")));
    }
}
