package com.visakhatourism.service;

import com.visakhatourism.entity.Role;
import com.visakhatourism.entity.User;
import com.visakhatourism.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.default-email:sivakumarallu4@gmail.com}")
    private String adminEmail;

    @Value("${app.admin.default-password:}")
    private String adminPassword;

    @Value("${app.admin.default-name:Siva Kumar Allu}")
    private String adminName;

    public DataInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (adminPassword == null || adminPassword.isBlank()) {
            logger.warn("ADMIN_PASSWORD environment variable is not set. Skipping default administrator bootstrap.");
            return;
        }
        if (adminPassword.length() < 12) {
            logger.warn("ADMIN_PASSWORD must be at least 12 characters. Skipping default administrator bootstrap.");
            return;
        }

        // Ensure Primary Author & Administrator
        String normalizedEmail = adminEmail.toLowerCase().trim();
        if (userRepository.findByEmail(normalizedEmail).isEmpty()) {
            User admin = new User(
                    adminName,
                    normalizedEmail,
                    passwordEncoder.encode(adminPassword),
                    Role.ROLE_ADMIN,
                    true, // verified
                    true  // enabled
            );
            userRepository.save(admin);
            logger.info("Primary Administrator bootstrapped: {} ({})", adminName, normalizedEmail);
        }

        // Ensure Second Author & Administrator if password configured
        String rakeshEmail = "rakeshparagada2004@gmail.com";
        userRepository.findByEmail(rakeshEmail).ifPresentOrElse(
                u -> {
                    if (u.getRole() != Role.ROLE_ADMIN) {
                        u.setRole(Role.ROLE_ADMIN);
                        u.setEmailVerified(true);
                        u.setEnabled(true);
                        userRepository.save(u);
                        logger.info("Upgraded existing user to ROLE_ADMIN: {}", rakeshEmail);
                    }
                },
                () -> {
                    User rakesh = new User(
                            "Rakesh Paragada",
                            rakeshEmail,
                            passwordEncoder.encode(adminPassword),
                            Role.ROLE_ADMIN,
                            true, // verified
                            true  // enabled
                    );
                    userRepository.save(rakesh);
                    logger.info("Second Administrator bootstrapped: {}", rakeshEmail);
                }
        );
    }
}
