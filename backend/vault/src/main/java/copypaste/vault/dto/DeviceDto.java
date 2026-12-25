package copypaste.vault.dto;

import java.time.LocalDateTime;

public class DeviceDto {

    public record DeviceRequest(
            String deviceName
    ) {}

    public record DeviceResponse(
            Long id,
            String deviceType,
            String browser,
            LocalDateTime lastActive
    ) {}
}