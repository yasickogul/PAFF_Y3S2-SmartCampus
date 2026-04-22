package com.smartcampus.service;

import com.smartcampus.exception.ResourceNotFoundException;
import com.smartcampus.model.Resource;
import com.smartcampus.repository.ResourceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ResourceService {

    private final ResourceRepository resourceRepository;

    public List<Resource> search(String type, String status, String location, Integer minCapacity) {
        return resourceRepository.search(type, status, location, minCapacity);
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
}
