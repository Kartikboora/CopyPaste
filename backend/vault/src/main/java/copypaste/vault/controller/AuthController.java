package copypaste.vault.controller;

import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;


import copypaste.vault.dto.DeviceDto;
import copypaste.vault.dto.UserDto;
import copypaste.vault.entity.User;
import copypaste.vault.repository.UserRepository;
import copypaste.vault.security.CustomUserDetails;
import copypaste.vault.security.CustomUserDetailsService;
import copypaste.vault.security.JwtService;
import copypaste.vault.service.DeviceService;
import copypaste.vault.service.EmailService;
import copypaste.vault.service.OtpService;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final DeviceService deviceService;
    private final OtpService otpService;
    private final CustomUserDetailsService customUserDetailsService; 
    private final EmailService emailService;

    public AuthController(AuthenticationManager authenticationManager, JwtService jwtService, UserRepository userRepository, DeviceService deviceService, OtpService otpService, CustomUserDetailsService customUserDetailsService, EmailService emailService
    ) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.userRepository = userRepository;
        this.deviceService = deviceService;
        this.otpService = otpService;
        this.customUserDetailsService = customUserDetailsService;
        this.emailService = emailService;
    }

    @PostMapping("/login")
public ResponseEntity<UserDto.AuthResponse> login(@RequestBody UserDto.LoginRequest request) {

    Authentication authentication = authenticationManager.authenticate(
        new UsernamePasswordAuthenticationToken(
            request.email(),
            request.password()
        )
    );

    CustomUserDetails userDetails =
        (CustomUserDetails) authentication.getPrincipal();

    String token = jwtService.generateToken(
        userDetails,
        userDetails.getId(),
        userDetails.getRole()
    );

    return ResponseEntity.ok(
        new UserDto.AuthResponse(token, userDetails.getId())
    );
}

    @PostMapping("/device")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<Void> registerDevice(@RequestBody DeviceDto.DeviceRequest request) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        Object principal = authentication.getPrincipal();

        User user;

        if (principal instanceof CustomUserDetails customUserDetails) {
            user = customUserDetails.getUser();
        } else {
            return ResponseEntity.status(401).build();
        }

        deviceService.registerDevice(user, request);

        return ResponseEntity.ok().build();
    }

    @GetMapping("/devices")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<List<DeviceDto.DeviceResponse>> getDevices() {
        return ResponseEntity.ok(deviceService.getDevices());
    }

    @PostMapping("/login/request-otp")
public ResponseEntity<String> requestOtp(@RequestBody UserDto.OtpRequest request) {

    String email = request.email();

    if (userRepository.findByEmail(email).isEmpty()) {
        return ResponseEntity.ok(
            "If an account exists with this email, an OTP has been sent."
        );
    }

    try {
        String otp = otpService.generateOtp(email);
        emailService.sendOtpEmail(email, otp);

        return ResponseEntity.ok(
            "If an account exists with this email, an OTP has been sent."
        );
    } catch (RuntimeException e) {
        return ResponseEntity.status(403).body(e.getMessage());
    }
}

    @PostMapping("/login/verify-otp")
public ResponseEntity<?> verifyOtp(@RequestBody UserDto.OtpRequest request) {

    boolean isValid = otpService.verifyOtp(
        request.email(),
        request.otp()
    );

    if (!isValid) {
        return ResponseEntity.status(401).body("Invalid OTP or Account Locked.");
    }

    User user = userRepository.findByEmail(request.email())
        .orElseThrow(() ->
            new UsernameNotFoundException(
                "User not found with email: " + request.email()
            )
        );

    UserDetails userDetails =
        customUserDetailsService.loadUserByUsername(request.email());

    String token = jwtService.generateToken(
        userDetails,
        user.getId(),
        user.getRole().name()
    );

    return ResponseEntity.ok(
        new UserDto.AuthResponse(token, user.getId())
    );
}
}