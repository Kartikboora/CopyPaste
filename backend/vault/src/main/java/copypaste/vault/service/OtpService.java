package copypaste.vault.service;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import java.util.Arrays;
import java.util.Random;
import java.util.concurrent.TimeUnit;

@Service
public class OtpService {

    private final StringRedisTemplate redisTemplate;

    public OtpService(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    public String generateOtp(String email) {
        if (Boolean.TRUE.equals(redisTemplate.hasKey("LOCK:" + email))) {
            throw new RuntimeException("Account temporarily locked due to too many failed attempts.");
        }

        String otp = String.format("%06d", new Random().nextInt(999999));
        
        // Sets/Overwrites the OTP
        redisTemplate.opsForValue().set("OTP:" + email, otp, 5, TimeUnit.MINUTES);
        // Resets strikes on a fresh request
        redisTemplate.delete("ATTEMPTS:" + email); 
        
        return otp;
    }

    public boolean verifyOtp(String email, String enteredOtp) {
        if (Boolean.TRUE.equals(redisTemplate.hasKey("LOCK:" + email))) {
            return false; 
        }

        String storedOtp = redisTemplate.opsForValue().get("OTP:" + email);
        
        if (storedOtp != null && storedOtp.equals(enteredOtp)) {
            // Success! Clear all penalties
            redisTemplate.delete(Arrays.asList("OTP:" + email, "ATTEMPTS:" + email, "PENALTY:" + email));
            return true;
        } else {
            handleFailedAttempt(email);
            return false;
        }
    }

    private void handleFailedAttempt(String email) {
        Long attempts = redisTemplate.opsForValue().increment("ATTEMPTS:" + email);
        
        if (attempts != null && attempts >= 3) {
            redisTemplate.delete("OTP:" + email); // Strike 3: Delete OTP
            
            Long penaltyTier = redisTemplate.opsForValue().increment("PENALTY:" + email);
            long lockMinutes = (penaltyTier == 1) ? 5 : 30; 
            
            redisTemplate.opsForValue().set("LOCK:" + email, "LOCKED", lockMinutes, TimeUnit.MINUTES);
        }
    }
}