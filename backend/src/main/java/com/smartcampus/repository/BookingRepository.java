package com.smartcampus.repository;

import com.smartcampus.model.Booking;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface BookingRepository extends MongoRepository<Booking, String> {

    List<Booking> findByUserIdOrderByBookingDateDescStartTimeDesc(String userId);

    List<Booking> findAllByOrderByBookingDateDescStartTimeDesc();

    /**
     * Conflict check: finds APPROVED bookings for the same resource on the same date
     * where time ranges overlap. Overlap: existing.start < newEnd AND existing.end > newStart.
     * String comparison works correctly for "HH:mm" format.
     * Optionally excludes a booking ID (for re-checking on approval).
     */
    @Query("{ 'resourceId': ?0, 'bookingDate': ?1, 'status': 'APPROVED',"
         + "  'startTime': { $lt: ?3 }, 'endTime': { $gt: ?2 },"
         + "  $or: [ { $expr: { $eq: [?4, null] } }, { '_id': { $ne: ?4 } } ] }")
    List<Booking> findConflicting(String resourceId, LocalDate date,
                                  String startTime, String endTime,
                                  String excludeId);
}
