package com.smartcampus;

import com.smartcampus.exception.ResourceNotFoundException;
import com.smartcampus.model.Resource;
import com.smartcampus.repository.ResourceRepository;
import com.smartcampus.service.ResourceService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ResourceServiceTest {

    @Mock ResourceRepository resourceRepository;
    @InjectMocks ResourceService resourceService;

    @Test
    void getById_exists_returnsResource() {
        Resource r = Resource.builder().id("res-1").name("Lab A")
            .type(Resource.ResourceType.LAB)
            .status(Resource.ResourceStatus.ACTIVE).location("Block A").build();
        when(resourceRepository.findById("res-1")).thenReturn(Optional.of(r));

        assertThat(resourceService.getById("res-1").getName()).isEqualTo("Lab A");
    }

    @Test
    void getById_notFound_throwsException() {
        when(resourceRepository.findById("bad-id")).thenReturn(Optional.empty());
        assertThatThrownBy(() -> resourceService.getById("bad-id"))
            .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void search_filtersResourcesInService() {
        Resource labA = Resource.builder().id("res-1").name("Lab A")
            .type(Resource.ResourceType.LAB)
            .status(Resource.ResourceStatus.ACTIVE)
            .location("Block A").capacity(30).build();
        Resource hallB = Resource.builder().id("res-2").name("Hall B")
            .type(Resource.ResourceType.LECTURE_HALL)
            .status(Resource.ResourceStatus.ACTIVE)
            .location("Block B").capacity(100).build();

        when(resourceRepository.findAll()).thenReturn(List.of(labA, hallB));

        List<Resource> result = resourceService.search("LAB", "ACTIVE", "Block A", 20);

        assertThat(result).hasSize(1);
        assertThat(result.getFirst().getId()).isEqualTo("res-1");
        verify(resourceRepository).findAll();
    }

    @Test
    void delete_callsRepositoryDelete() {
        Resource r = Resource.builder().id("res-1").name("Projector")
            .type(Resource.ResourceType.EQUIPMENT)
            .status(Resource.ResourceStatus.ACTIVE).location("Store").build();
        when(resourceRepository.findById("res-1")).thenReturn(Optional.of(r));
        resourceService.delete("res-1");
        verify(resourceRepository).delete(r);
    }
}
