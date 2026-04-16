package com.smartcampus.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.Set;
import java.util.UUID;

@Service
public class FileStorageService {

    private final Path uploadDir;
    private static final long MAX_SIZE = 5 * 1024 * 1024;
    private static final Set<String> ALLOWED = Set.of("image/jpeg", "image/png", "image/webp");

    public FileStorageService(@Value("${app.file-storage.upload-dir}") String dir) throws IOException {
        this.uploadDir = Paths.get(dir).toAbsolutePath().normalize();
        Files.createDirectories(this.uploadDir);
    }

    public String store(MultipartFile file) throws IOException {
        if (file.getSize() > MAX_SIZE)
            throw new IllegalArgumentException("File exceeds 5 MB limit");
        String ct = file.getContentType();
        if (ct == null || !ALLOWED.contains(ct))
            throw new IllegalArgumentException("Only JPEG, PNG and WebP images allowed");

        String original = StringUtils.cleanPath(
            file.getOriginalFilename() != null ? file.getOriginalFilename() : "upload");
        String ext = original.contains(".") ? original.substring(original.lastIndexOf('.')) : "";
        String stored = UUID.randomUUID() + ext;
        Files.copy(file.getInputStream(), uploadDir.resolve(stored), StandardCopyOption.REPLACE_EXISTING);
        return stored;
    }

    public Path load(String fileName) {
        return uploadDir.resolve(fileName).normalize();
    }

    public void delete(String fileName) throws IOException {
        Files.deleteIfExists(load(fileName));
    }
}
