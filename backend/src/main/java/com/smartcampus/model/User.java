package com.smartcampus.model;

import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import com.fasterxml.jackson.annotation.JsonIgnore;

import java.time.LocalDateTime;

@Document(collection = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    private String id;

    private String name;

    @Indexed(unique = true)
    private String email;

    @JsonIgnore
    private String passwordHash;

    @Builder.Default
    private Role role = Role.USER;

    private String oauthProvider;

    @Indexed(unique = true, sparse = true)
    private String oauthSub;

    private String avatarUrl;

    @CreatedDate
    private LocalDateTime createdAt;

    public enum Role {
        USER, ADMIN, TECHNICIAN
    }
}
