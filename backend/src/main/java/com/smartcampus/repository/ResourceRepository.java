package com.smartcampus.repository;

import com.smartcampus.model.Resource;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ResourceRepository extends MongoRepository<Resource, String> {

    /**
     * Dynamic search — null params are excluded from the filter.
     * Uses MongoDB regex for location partial match.
     */
    @Query("{ $and: ["
         + "  { $or: [ { $expr: { $eq: [?0, null] } }, { 'type': ?0 } ] },"
         + "  { $or: [ { $expr: { $eq: [?1, null] } }, { 'status': ?1 } ] },"
         + "  { $or: [ { $expr: { $eq: [?2, null] } }, { 'location': { $regex: ?2, $options: 'i' } } ] },"
         + "  { $or: [ { $expr: { $eq: [?3, null] } }, { 'capacity': { $gte: ?3 } } ] }"
         + "] }")
    List<Resource> search(String type, String status, String location, Integer minCapacity);

    List<Resource> findByStatus(Resource.ResourceStatus status);
}
