package org.raoamigos.apigateway.config;

import org.junit.jupiter.api.Test;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Guards against the login HTTP 404 regression: route lists bind by index
 * across local application.yaml and config-server api-gateway.yml, so both
 * files (and GatewayConfig) must carry the full canonical route table.
 */
class GatewayRoutesConfigTest {

    private static final List<String> REQUIRED_PATHS = List.of(
            "/auth/login", "/auth/signup", "/auth/forgot-password",
            "/auth/reset-password", "/auth/verify-otp", "/auth/resend-otp",
            "/auth/profile", "/auth/profile/**", "/auth/users/**", "/auth/agents",
            "/auth/admin/activity", "/auth/my-activity", "/auth/change-password",
            "/auth-admin/**", "/deliveries/**", "/feedback/**", "/tracking/**", "/admin/**");

    @Test
    void localYamlContainsEveryRoute() throws Exception {
        String yaml = Files.readString(Path.of("src/main/resources/application.yaml"));
        REQUIRED_PATHS.forEach(p -> assertTrue(yaml.contains(p), "missing route " + p));
    }

    @Test
    void javaConfigContainsEveryRoute() throws Exception {
        String java = Files.readString(Path.of(
                "src/main/java/org/raoamigos/apigateway/config/GatewayConfig.java"));
        REQUIRED_PATHS.forEach(p -> assertTrue(java.contains(p), "missing route " + p));
    }
}
