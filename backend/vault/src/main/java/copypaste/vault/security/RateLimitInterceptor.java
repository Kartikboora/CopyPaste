package copypaste.vault.security;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;
import jakarta.servlet.http.HttpServletRequest; // Use javax.servlet if on Spring Boot 2.x
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;

import java.util.concurrent.TimeUnit;

@Component
@Slf4j
public class RateLimitInterceptor implements HandlerInterceptor {

    private final StringRedisTemplate redisTemplate;
    private static final int MAX_REQUESTS_PER_MINUTE = 5;

    public RateLimitInterceptor(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        String clientIp = request.getRemoteAddr();
        String key = "RATE_LIMIT:" + clientIp;
        
        Long requests = redisTemplate.opsForValue().increment(key);
        log.info("Requests from IP {}: {}", clientIp, requests);
        
        if (requests != null && requests == 1) {
            redisTemplate.expire(key, 1, TimeUnit.MINUTES);
        }
        
        if (requests != null && requests > MAX_REQUESTS_PER_MINUTE) {
            response.setStatus(429);
            response.getWriter().write("Too many requests. Please try again in a minute.");
            log.warn("Rate limit exceeded for IP {}: {} requests", clientIp, requests);
            return false; // Blocks the request from reaching your controller
        }
        
        return true; // Allows the request through
    }
}