package copypaste.vault.dto;

public class UserDto {

    public record LoginRequest(String email, String password) {}

    public record UserRegistrationRequest(String name, String email, String password) {}

    public record AuthResponse(String token,Long userId) {}

    public record OtpRequest(String email,String otp) {}
}