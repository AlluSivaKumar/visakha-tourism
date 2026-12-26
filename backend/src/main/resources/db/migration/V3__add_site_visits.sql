-- V3__add_site_visits.sql: Privacy-safe hourly website visitor analytics

CREATE TABLE IF NOT EXISTS site_visits (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    visitor_hash VARCHAR(64) NOT NULL,
    page_path VARCHAR(200) NOT NULL,
    visit_hour VARCHAR(13) NOT NULL,
    visited_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_visitor_hour_path (visitor_hash, visit_hour, page_path)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_site_visits_hour ON site_visits (visit_hour);
CREATE INDEX idx_site_visits_visitor ON site_visits (visitor_hash);
