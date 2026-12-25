package copypaste.vault.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Represents a device used by a user.
 * Mapped to the 'devices' table.
 */
@Entity
@Table(name = "devices")
public class Device {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Maps field to specific 'device_name' column
    @Column(name = "device_name", nullable = false)
    private String deviceName;

    // Maps field to specific 'last_active' column
    @Column(name = "last_active")
    private LocalDateTime lastActive;

    @Column(name = "device_type")
    private String deviceType;

    @Column(name = "browser")
    private String browser;

    // FetchType.LAZY improves performance by avoiding fetching the user until needed.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    // --- Getters and Setters ---
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getDeviceName() { return deviceName; }
    public void setDeviceName(String deviceName) { this.deviceName = deviceName; }

    public LocalDateTime getLastActive() { return lastActive; }
    public void setLastActive(LocalDateTime lastActive) { this.lastActive = lastActive; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getDeviceType() { return deviceType; }
    public void setDeviceType(String deviceType) { this.deviceType = deviceType; }

    public String getBrowser() { return browser; }
    public void setBrowser(String browser) { this.browser = browser; }
}