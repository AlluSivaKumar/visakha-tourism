package com.visakhatourism.controller;

import com.visakhatourism.dto.ApiResponse;
import com.visakhatourism.entity.SiteVisit;
import com.visakhatourism.repository.SiteVisitRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HexFormat;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private static final DateTimeFormatter HOUR_FORMAT = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH");
    private final SiteVisitRepository siteVisitRepository;

    public AnalyticsController(SiteVisitRepository siteVisitRepository) {
        this.siteVisitRepository = siteVisitRepository;
    }

    @PostMapping("/visit")
    public ResponseEntity<ApiResponse<String>> recordVisit(
            @RequestBody(required = false) Map<String, String> payload,
            HttpServletRequest request) {

        String rawPath = payload != null ? payload.getOrDefault("path", "/") : "/";
        String pagePath = sanitizePath(rawPath);
        String clientId = payload != null ? payload.getOrDefault("visitorId", "") : "";

        // Never store raw IP addresses — hash IP + User-Agent (or anonymous visitor ID) with SHA-256
        String seed = !clientId.isBlank()
                ? "cid:" + clientId.trim()
                : request.getRemoteAddr() + "|" + String.valueOf(request.getHeader("User-Agent"));
        String visitorHash = sha256(seed);
        String visitHour = LocalDateTime.now().format(HOUR_FORMAT);

        try {
            if (!siteVisitRepository.existsByVisitorHashAndVisitHourAndPagePath(visitorHash, visitHour, pagePath)) {
                siteVisitRepository.save(new SiteVisit(visitorHash, pagePath, visitHour));
            }
        } catch (Exception ignored) {
            // Concurrent duplicate insert for same hour/path is safely ignored
        }

        return ResponseEntity.ok(ApiResponse.success("Visit recorded", "OK"));
    }

    private String sanitizePath(String path) {
        if (path == null || path.isBlank()) return "/";
        String clean = path.split("\\?")[0].trim();
        if (clean.length() > 190) clean = clean.substring(0, 190);
        return clean.startsWith("/") ? clean : "/" + clean;
    }

    private String sha256(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] hash = md.digest(input.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (Exception e) {
            return Integer.toHexString(input.hashCode());
        }
    }
}
