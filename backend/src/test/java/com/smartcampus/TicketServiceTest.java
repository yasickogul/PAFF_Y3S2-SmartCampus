package com.smartcampus;

import com.smartcampus.model.*;
import com.smartcampus.model.Ticket.TicketStatus;
import com.smartcampus.repository.CommentRepository;
import com.smartcampus.repository.TicketRepository;
import com.smartcampus.service.FileStorageService;
import com.smartcampus.service.NotificationService;
import com.smartcampus.service.TicketService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TicketServiceTest {

    @Mock TicketRepository ticketRepository;
    @Mock CommentRepository commentRepository;
    @Mock NotificationService notificationService;
    @Mock FileStorageService fileStorageService;

    @InjectMocks TicketService ticketService;

    private User user;
    private Ticket ticket;

    @BeforeEach
    void setUp() {
        user = User.builder().id("user-1").name("Bob")
            .email("bob@test.com").role(User.Role.USER).build();
        ticket = Ticket.builder()
            .id("ticket-1").userId("user-1").user(user)
            .location("Lab B").category(Ticket.TicketCategory.IT_EQUIPMENT)
            .description("Projector broken").priority(Ticket.TicketPriority.HIGH)
            .status(TicketStatus.OPEN).build();
    }

    @Test
    void create_noFiles_savesTicket() throws Exception {
        when(ticketRepository.save(any())).thenAnswer(i -> i.getArgument(0));
        Ticket saved = ticketService.create(ticket, null);
        assertThat(saved.getStatus()).isEqualTo(TicketStatus.OPEN);
    }

    @Test
    void create_tooManyFiles_throwsException() {
        var files = List.of(
            mock(MultipartFile.class), mock(MultipartFile.class),
            mock(MultipartFile.class), mock(MultipartFile.class)
        );
        assertThatThrownBy(() -> ticketService.create(ticket, files))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("Maximum 3");
    }

    @Test
    void editComment_byNonOwner_throwsSecurityException() {
        User other = User.builder().id("other-99").role(User.Role.USER).build();
        Comment comment = Comment.builder()
            .id("c-1").ticketId("ticket-1").userId("user-1").content("Hello").build();
        when(commentRepository.findById("c-1")).thenReturn(Optional.of(comment));

        assertThatThrownBy(() -> ticketService.editComment("c-1", other, "Changed"))
            .isInstanceOf(SecurityException.class);
    }

    @Test
    void addComment_notifiesTicketOwner() {
        User staff = User.builder().id("staff-2").name("Staff")
            .email("staff@test.com").role(User.Role.TECHNICIAN).build();
        when(ticketRepository.findById("ticket-1")).thenReturn(Optional.of(ticket));
        when(commentRepository.save(any())).thenAnswer(i -> i.getArgument(0));

        ticketService.addComment("ticket-1", staff, "On it");
        verify(notificationService).notifyCommentAdded(ticket, staff);
    }
}
