package com.visakhatourism.repository;

import com.visakhatourism.entity.SiteVisit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface SiteVisitRepository extends JpaRepository<SiteVisit, Long> {

    boolean existsByVisitorHashAndVisitHourAndPagePath(String visitorHash, String visitHour, String pagePath);

    @Query("SELECT COUNT(DISTINCT s.visitorHash) FROM SiteVisit s")
    long countDistinctVisitors();
}
