package copypaste.vault.service;

import copypaste.vault.dto.UserDto;
import copypaste.vault.entity.User;
import copypaste.vault.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

   public User registerUser(UserDto.UserRegistrationRequest request) {

    if (userRepository.findByEmail(request.email()).isPresent()) {
        throw new RuntimeException("Email already registered");
    }

    User user = new User();
    user.setName(request.name());
    user.setEmail(request.email());
    user.setPassword(passwordEncoder.encode(request.password()));

    return userRepository.save(user);
}
}