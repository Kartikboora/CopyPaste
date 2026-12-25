package copypaste.vault.service;

import copypaste.vault.dto.DeviceDto;
import copypaste.vault.entity.Device;
import copypaste.vault.entity.User;
import copypaste.vault.repository.DeviceRepository;
import copypaste.vault.security.CustomUserDetails;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class DeviceService {

    private final DeviceRepository deviceRepository;

    public DeviceService(DeviceRepository deviceRepository) {
        this.deviceRepository = deviceRepository;
    }

    public List<DeviceDto.DeviceResponse> getDevices() {

        Long userId = getAuthenticatedUserId();

        return deviceRepository
                .findByUserId(userId)
                .stream()
                .map(device -> new DeviceDto.DeviceResponse(
                        device.getId(),
                        device.getDeviceType(),
                        device.getBrowser(),
                        device.getLastActive()
                ))
                .toList();
    }

    public Device registerDevice(User user, DeviceDto.DeviceRequest request) {

    String raw = request.deviceName();

    String[] parts = raw.split(" - ");

    String platform =
            parts.length > 0 ? parts[0].trim() : "Unknown";

    String browser =
            parts.length > 1 ? parts[1].trim() : "Unknown";

    String p = platform.toLowerCase();

    String deviceType;

    if (p.contains("iphone")
            || p.contains("ipad")
            || p.contains("android")) {
        deviceType = "Mobile";
    } else {
        deviceType = "Desktop";
    }

    Optional<Device> existing =
            deviceRepository.findByUserIdAndDeviceName(
                    user.getId(),
                    raw
            );

    if (existing.isPresent()) {

        Device device = existing.get();

        device.setLastActive(LocalDateTime.now());
        device.setBrowser(browser);
        device.setDeviceType(deviceType);

        return deviceRepository.save(device);
    }

    Device device = new Device();

    device.setUser(user);
    device.setDeviceName(raw);
    device.setBrowser(browser);
    device.setDeviceType(deviceType);
    device.setLastActive(LocalDateTime.now());

    return deviceRepository.save(device);
}

    private Long getAuthenticatedUserId() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        if (
                authentication == null ||
                !(authentication.getPrincipal()
                        instanceof CustomUserDetails customUserDetails)
        ) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Authentication required"
            );
        }

        User user = customUserDetails.getUser();

        if (user == null || user.getId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Authentication required"
            );
        }

        return user.getId();
    }
}