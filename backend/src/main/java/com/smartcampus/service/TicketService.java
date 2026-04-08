package com.smartcampus.service;

import com.smartcampus.exception.ResourceNotFoundException;
import com.smartcampus.model.*;
import com.smartcampus.model.Ticket.TicketStatus;
import com.smartcampus.repository.CommentRepository;
import com.smartcampus.repository.TicketRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class TicketService {

    private static final int MAX_ATTACHMENTS = 3;

    private final TicketRepository ticketRepository;
    private final CommentRepository commentRepository;
    private final NotificationService notificationService;
    private final FileStorageService fileStorageService;

    public List<Ticket> getMyTickets(String userId) {
        return ticketRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<Ticket> getAllTickets() {
        return ticketRepository.findAllByOrderByCreatedAtDesc();
    }

    public Ticket getById(String id) {
        return ticketRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Ticket", id));
    }

    public Ticket create(Ticket ticket, List<MultipartFile> files) throws IOException {
        if (files != null && files.size() > MAX_ATTACHMENTS) {
            throw new IllegalArgumentException("Maximum " + MAX_ATTACHMENTS + " attachments allowed");
        }
        if (ticket.getUser() != null) ticket.setUserId(ticket.getUser().getId());
        if (ticket.getResource() != null) ticket.setResourceId(ticket.getResource().getId());

        if (files != null) {
            for (MultipartFile file : files) {
                String path = fileStorageService.store(file);
                ticket.getAttachments().add(TicketAttachment.builder()
                    .id(UUID.randomUUID().toString())
                    .fileName(file.getOriginalFilename())
                    .filePath(path)
                    .mimeType(file.getContentType())
                    .createdAt(LocalDateTime.now())
                    .build());
            }
        }
        return ticketRepository.save(ticket);
    }

    public Ticket updateStatus(String ticketId, TicketStatus newStatus,
                               String resolutionNotes, String rejectReason) {
        Ticket ticket = getById(ticketId);
        ticket.setStatus(newStatus);
        if (resolutionNotes != null) ticket.setResolutionNotes(resolutionNotes);
        if (rejectReason    != null) ticket.setRejectReason(rejectReason);
        Ticket saved = ticketRepository.save(ticket);
        notificationService.notifyTicketStatusChanged(saved);
        return saved;
    }

    public Ticket assign(String ticketId, User technician) {
        Ticket ticket = getById(ticketId);
        ticket.setAssignedTo(technician);
        ticket.setAssignedToId(technician.getId());
        ticket.setStatus(TicketStatus.IN_PROGRESS);
        return ticketRepository.save(ticket);
    }

    public List<Comment> getComments(String ticketId) {
        return commentRepository.findByTicketIdOrderByCreatedAtAsc(ticketId);
    }

    public Comment addComment(String ticketId, User author, String content) {
        Ticket ticket = getById(ticketId);
        Comment comment = Comment.builder()
            .ticketId(ticketId)
            .userId(author.getId())
            .user(author)
            .content(content)
            .build();
        Comment saved = commentRepository.save(comment);
        notificationService.notifyCommentAdded(ticket, author);
        return saved;
    }

    public Comment editComment(String commentId, User requestingUser, String newContent) {
        Comment comment = commentRepository.findById(commentId)
            .orElseThrow(() -> new ResourceNotFoundException("Comment", commentId));
        if (!comment.getUserId().equals(requestingUser.getId())) {
            throw new SecurityException("You can only edit your own comments");
        }
        comment.setContent(newContent);
        return commentRepository.save(comment);
    }

    public void deleteComment(String commentId, User requestingUser) {
        Comment comment = commentRepository.findById(commentId)
            .orElseThrow(() -> new ResourceNotFoundException("Comment", commentId));
        boolean isOwner = comment.getUserId().equals(requestingUser.getId());
        boolean isAdmin = requestingUser.getRole() == User.Role.ADMIN;
        if (!isOwner && !isAdmin) {
            throw new SecurityException("You are not allowed to delete this comment");
        }
        commentRepository.delete(comment);
    }
}
