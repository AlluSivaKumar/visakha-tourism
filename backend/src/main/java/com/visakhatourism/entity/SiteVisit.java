package com.visakhatourism.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "site_visits",
    uniqueConstraints = @UniqueConstraint(columnNames = {"visitor_hash", "visit_hour", "page_path"})
)
public class SiteVisit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "visitor_hash", nullable = false, length = 64)
    private String visitorHash;

    @Column(name = "page_path", nullable = false, length = 200)
    private String pagePath;

    @Column(name = "visit_hour", nullable = false, length = 13)
    private String visitHour;

    @Column(name = "visited_at", nullable = false, updatable = false)
    private LocalDateTime visitedAt = LocalDateTime.now();

    public SiteVisit() {}

    public SiteVisit(String visitorHash, String pagePath, String visitHour) {
        this.visitorHash = visitorHash;
        this.pagePath = pagePath;
        this.visitHour = visitHour;
        this.visitedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public String getVisitorHash() { return visitorHash; }
    public String getPagePath() { return pagePath; }
    public String getVisitHour() { return visitHour; }
    public LocalDateTime getVisitedAt() { return visitedAt; }
}
