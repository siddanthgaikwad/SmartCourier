package org.raoamigos.apigateway.config;

import org.raoamigos.apigateway.filter.AuthenticationFilter;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class GatewayConfig {

    private final AuthenticationFilter authenticationFilter;

    public GatewayConfig(AuthenticationFilter authenticationFilter) {
        this.authenticationFilter = authenticationFilter;
    }

    /**
     * Canonical route table. Keep identical (same routes, same order) in:
     * api-gateway/src/main/resources/application.yaml and
     * config-server/src/main/resources/config/api-gateway.yml
     * Spring binds route lists by index across property sources, so a
     * shorter local list silently overrides the first config-server
     * routes (this dropped /auth/login and caused HTTP 404 on login).
     */
    @Bean
    public RouteLocator customRouteLocator(RouteLocatorBuilder builder) {
        return builder.routes()
                .route("auth-public-route", r -> r.path(
                                "/auth/login", "/auth/signup", "/auth/forgot-password",
                                "/auth/reset-password", "/auth/verify-otp", "/auth/resend-otp")
                        .uri("lb://AUTH-SERVICE"))
                .route("auth-secured-route", r -> r.path(
                                "/auth/profile", "/auth/profile/**", "/auth/users/**", "/auth/agents",
                                "/auth/admin/activity", "/auth/my-activity", "/auth/change-password")
                        .filters(f -> f.filter(authenticationFilter.apply(new AuthenticationFilter.Config())))
                        .uri("lb://AUTH-SERVICE"))
                .route("auth-admin-route", r -> r.path("/auth-admin/**")
                        .filters(f -> f.filter(authenticationFilter.apply(new AuthenticationFilter.Config())))
                        .uri("lb://AUTH-SERVICE"))
                .route("delivery-service", r -> r.path("/deliveries/**")
                        .filters(f -> f.filter(authenticationFilter.apply(new AuthenticationFilter.Config())))
                        .uri("lb://DELIVERY-SERVICE"))
                .route("feedback-service", r -> r.path("/feedback/**")
                        .filters(f -> f.filter(authenticationFilter.apply(new AuthenticationFilter.Config())))
                        .uri("lb://DELIVERY-SERVICE"))
                .route("tracking-service", r -> r.path("/tracking/**")
                        .filters(f -> f.filter(authenticationFilter.apply(new AuthenticationFilter.Config())))
                        .uri("lb://TRACKING-SERVICE"))
                .route("admin-service", r -> r.path("/admin/**")
                        .filters(f -> f.filter(authenticationFilter.apply(new AuthenticationFilter.Config())))
                        .uri("lb://ADMIN-SERVICE"))
                .build();
    }
}
