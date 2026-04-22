package com.smartcampus.service;

import com.smartcampus.exception.ResourceNotFoundException;
import com.smartcampus.model.Resource;
import com.smartcampus.repository.ResourceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class ResourceService {

    private final ResourceRepository resourceRepository;

    public List<Resource> search(String type, String status, String location, Integer minCapacity) {
        Resource.ResourceType parsedType = parseType(type);
        Resource.ResourceStatus parsedStatus = parseStatus(status);
        String locationFilter = location == null ? null : location.trim().toLowerCase(Locale.ROOT);

        return resourceRepository.findAll().stream()
            .filter(resource -> parsedType == null || resource.getType() == parsedType)
            .filter(resource -> parsedStatus == null || resource.getStatus() == parsedStatus)
            .filter(resource -> locationFilter == null || locationFilter.isBlank()
                || (resource.getLocation() != null
                && resource.getLocation().toLowerCase(Locale.ROOT).contains(locationFilter)))
            .filter(resource -> minCapacity == null || (resource.getCapacity() != null && resource.getCapacity() >= minCapacity))
            .toList();
    }

    public Resource getById(String id) {
        return resourceRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Resource", id));
    }

    public Resource create(Resource resource) {
        return resourceRepository.save(resource);
    }

    public Resource update(String id, Resource updated) {
        Resource existing = getById(id);
        existing.setName(updated.getName());
        existing.setType(updated.getType());
        existing.setCapacity(updated.getCapacity());
        existing.setLocation(updated.getLocation());
        existing.setDescription(updated.getDescription());
        existing.setStatus(updated.getStatus());
        if (updated.getAvailabilityWindows() != null) {
            existing.setAvailabilityWindows(updated.getAvailabilityWindows());
        }
        return resourceRepository.save(existing);
    }

    public void delete(String id) {
        Resource resource = getById(id);
        resourceRepository.delete(resource);
    }

    private Resource.ResourceType parseType(String type) {
        if (type == null || type.isBlank()) return null;
        try {
            return Resource.ResourceType.valueOf(type.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Invalid resource type: " + type);
        }
    }

    private Resource.ResourceStatus parseStatus(String status) {
        if (status == null || status.isBlank()) return null;
        try {
            return Resource.ResourceStatus.valueOf(status.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Invalid resource status: " + status);
        }
    }
}
