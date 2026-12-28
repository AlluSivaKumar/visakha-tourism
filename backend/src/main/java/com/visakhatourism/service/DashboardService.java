package com.visakhatourism.service;

import com.visakhatourism.dto.DestinationDtos.DashboardMetricsDto;
import com.visakhatourism.dto.DestinationDtos.DestinationSummaryDto;
import com.visakhatourism.entity.Destination;
import com.visakhatourism.entity.Role;
import com.visakhatourism.repository.DestinationPhotoRepository;
import com.visakhatourism.repository.DestinationRepository;
import com.visakhatourism.repository.SiteVisitRepository;
import com.visakhatourism.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private static final Logger logger = LoggerFactory.getLogger(DashboardService.class);

    private final DestinationRepository destinationRepository;
    private final DestinationPhotoRepository photoRepository;
    private final DestinationService destinationService;
    private final UserRepository userRepository;
    private final SiteVisitRepository siteVisitRepository;

    private volatile DashboardMetricsDto cachedHourlyMetrics;
    private volatile LocalDateTime lastUpdatedAt;

    public DashboardService(DestinationRepository destinationRepository,
                            DestinationPhotoRepository photoRepository,
                            DestinationService destinationService,
                            UserRepository userRepository,
                            SiteVisitRepository siteVisitRepository) {
        this.destinationRepository = destinationRepository;
        this.photoRepository = photoRepository;
        this.destinationService = destinationService;
        this.userRepository = userRepository;
        this.siteVisitRepository = siteVisitRepository;
    }

    /**
     * Automatically refreshes cached user count & website visitor count every 1 hour (3,600,000 ms).
     */
    @Scheduled(fixedRate = 3_600_000L, initialDelay = 5_000L)
    public void refreshHourlyMetrics() {
        try {
            cachedHourlyMetrics = computeMetrics();
            logger.info("Admin dashboard hourly snapshot updated: users={}, visits={}, uniqueVisitors={}",
                    cachedHourlyMetrics.getTotalUsers(),
                    cachedHourlyMetrics.getTotalWebsiteVisits(),
                    cachedHourlyMetrics.getUniqueWebsiteVisitors());
        } catch (Exception ex) {
            logger.warn("Hourly dashboard metrics refresh skipped: {}", ex.getMessage());
        }
    }

    public DashboardMetricsDto getMetrics() {
        return getMetrics(false);
    }

    public DashboardMetricsDto getMetrics(boolean forceRefresh) {
        if (forceRefresh || cachedHourlyMetrics == null || lastUpdatedAt == null
                || lastUpdatedAt.plusHours(1).isBefore(LocalDateTime.now())) {
            cachedHourlyMetrics = computeMetrics();
        }
        return cachedHourlyMetrics;
    }

    private DashboardMetricsDto computeMetrics() {
        long totalDestinations = destinationRepository.count();
        long publishedDestinations = destinationRepository.countByPublished(true);
        long unpublishedDestinations = destinationRepository.countByPublished(false);
        long totalPhotos = photoRepository.count();
        long totalUsers = userRepository.countByRole(Role.ROLE_USER);

        long totalWebsiteVisits = 0;
        long uniqueWebsiteVisitors = 0;
        try {
            totalWebsiteVisits = siteVisitRepository.count();
            uniqueWebsiteVisitors = siteVisitRepository.countDistinctVisitors();
        } catch (Exception ex) {
            logger.debug("site_visits table not yet ready: {}", ex.getMessage());
        }

        List<Object[]> rawCounts = destinationRepository.countDestinationsByCategory();
        Map<String, Long> categoryCounts = new LinkedHashMap<>();
        for (Object[] row : rawCounts) {
            categoryCounts.put((String) row[0], (Long) row[1]);
        }

        List<DestinationSummaryDto> recent = destinationRepository.findTop6ByOrderByUpdatedAtDesc().stream()
                .map(this::toSummaryDto)
                .collect(Collectors.toList());

        LocalDateTime now = LocalDateTime.now();
        this.lastUpdatedAt = now;

        return new DashboardMetricsDto(
                totalDestinations,
                publishedDestinations,
                unpublishedDestinations,
                totalPhotos,
                totalUsers,
                totalWebsiteVisits,
                uniqueWebsiteVisitors,
                now,
                now.plusHours(1),
                categoryCounts,
                recent
        );
    }

    private DestinationSummaryDto toSummaryDto(Destination d) {
        DestinationSummaryDto dto = new DestinationSummaryDto();
        dto.setId(d.getId());
        dto.setName(d.getName());
        dto.setSlug(d.getSlug());
        dto.setShortDescription(d.getShortDescription());
        dto.setCategoryId(d.getCategory().getId());
        dto.setCategoryName(d.getCategory().getName());
        dto.setCategorySlug(d.getCategory().getSlug());
        dto.setAddress(d.getAddress());
        dto.setLatitude(d.getLatitude());
        dto.setLongitude(d.getLongitude());
        dto.setPrimaryImageUrl(d.getPrimaryImageUrl());
        dto.setFeatured(d.isFeatured());
        dto.setPublished(d.isPublished());
        dto.setDirectionsUrl(destinationService.generateDirectionsUrl(d));
        dto.setUpdatedAt(d.getUpdatedAt());
        return dto;
    }
}
