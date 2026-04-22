package com.smartcampus;

import com.smartcampus.exception.BookingConflictException;
import com.smartcampus.model.Booking;
import com.smartcampus.model.Booking.BookingStatus;
import com.smartcampus.model.Resource;
import com.smartcampus.model.User;
import com.smartcampus.repository.BookingRepository;
import com.smartcampus.service.BookingService;
import com.smartcampus.service.NotificationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock BookingRepository bookingRepository;
    @Mock NotificationService notificationService;

    @InjectMocks BookingService bookingService;

    private User user;
    private Resource resource;
    private Booking booking;

    @BeforeEach
    void setUp() {
        user = User.builder().id("user-1").name("Alice")
            .email("alice@test.com").role(User.Role.USER).build();

        resource = Resource.builder().id("res-1").name("Lab A")
            .type(Resource.ResourceType.LAB)
            .status(Resource.ResourceStatus.ACTIVE).build();

        booking = Booking.builder()
            .user(user).resource(resource)
            .userId("user-1").resourceId("res-1")
            .bookingDate(LocalDate.of(2026, 5, 10))
            .startTime("09:00").endTime("11:00")
            .purpose("Project meeting").build();
    }

    @Test
    void create_noConflict_savesAsPending() {
        when(bookingRepository.findConflicting(any(), any(), any(), any(), any()))
            .thenReturn(List.of());
        when(bookingRepository.save(any())).thenAnswer(i -> i.getArgument(0));

        Booking saved = bookingService.create(booking);

        assertThat(saved.getStatus()).isEqualTo(BookingStatus.PENDING);
        verify(bookingRepository).save(booking);
    }

    @Test
    void create_withConflict_throwsBookingConflictException() {
        Booking existing = Booking.builder().status(BookingStatus.APPROVED).build();
        when(bookingRepository.findConflicting(any(), any(), any(), any(), any()))
            .thenReturn(List.of(existing));

        assertThatThrownBy(() -> bookingService.create(booking))
            .isInstanceOf(BookingConflictException.class);
        verify(bookingRepository, never()).save(any());
    }

    @Test
    void review_approve_notifiesUser() {
        User admin = User.builder().id("admin-1").role(User.Role.ADMIN)
            .name("Admin").email("admin@test.com").build();
        booking.setId("booking-1");
        booking.setStatus(BookingStatus.PENDING);

        when(bookingRepository.findById("booking-1")).thenReturn(Optional.of(booking));
        when(bookingRepository.findConflicting(any(), any(), any(), any(), any()))
            .thenReturn(List.of());
        when(bookingRepository.save(any())).thenAnswer(i -> i.getArgument(0));

        Booking result = bookingService.review("booking-1", admin, BookingStatus.APPROVED, null);

        assertThat(result.getStatus()).isEqualTo(BookingStatus.APPROVED);
        verify(notificationService).notifyBookingReviewed(result);
    }

    @Test
    void cancel_byOwner_setsStatusCancelled() {
        booking.setId("booking-1");
        booking.setStatus(BookingStatus.APPROVED);

        when(bookingRepository.findById("booking-1")).thenReturn(Optional.of(booking));
        when(bookingRepository.save(any())).thenAnswer(i -> i.getArgument(0));

        Booking cancelled = bookingService.cancel("booking-1", user);
        assertThat(cancelled.getStatus()).isEqualTo(BookingStatus.CANCELLED);
    }

    @Test
    void cancel_byNonOwner_throwsSecurityException() {
        User other = User.builder().id("other-99").role(User.Role.USER).build();
        booking.setId("booking-1");
        booking.setStatus(BookingStatus.APPROVED);

        when(bookingRepository.findById("booking-1")).thenReturn(Optional.of(booking));

        assertThatThrownBy(() -> bookingService.cancel("booking-1", other))
            .isInstanceOf(SecurityException.class);
    }
}
