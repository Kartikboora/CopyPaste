package copypaste.vault.security;

import copypaste.vault.entity.Role;
import copypaste.vault.entity.User;
import java.util.Collection;
import java.util.Collections;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

public class CustomUserDetails implements UserDetails {

    private final Long id;
    private final String email;
    private final String password;
    private final String role;

    public CustomUserDetails(User user) {
        this(user.getId(), user.getEmail(), user.getPassword(), user.getRole() == null ? null : user.getRole().name());
    }

    public CustomUserDetails(Long id, String email, String password, String role) {
        this.id = id;
        this.email = email;
        this.password = password;
        this.role = normalizeRole(role);
    }

    public User getUser() {
        User user = new User();
        user.setId(id);
        user.setEmail(email);
        user.setPassword(password);

        if (role != null && !role.isBlank()) {
            user.setRole(Role.valueOf(role));
        }

        return user;
    }

    public Long getId() {
        return id;
    }

    public String getRole() {
        return role;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        if (role == null || role.isBlank()) {
            return Collections.emptyList();
        }

        return Collections.singletonList(new SimpleGrantedAuthority(role));
    }

    @Override
    public String getPassword() {
        return password;
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }

    private String normalizeRole(String role) {
        if (role == null || role.isBlank()) {
            return null;
        }

        return role.startsWith("ROLE_") ? role : "ROLE_" + role;
    }
}
