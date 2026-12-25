package copypaste.vault.controller;

import java.util.List;
import copypaste.vault.service.DeviceService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.security.access.prepost.PreAuthorize;

import copypaste.vault.dto.DeviceDto;

@RestController
@RequestMapping("/api")
public class DeviceController {
    
    private final DeviceService deviceService;

    public DeviceController(DeviceService deviceService) {
        this.deviceService = deviceService;
    }

    @GetMapping("/devices")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public List<DeviceDto.DeviceResponse> getDevices() {
        return deviceService.getDevices();
    }
}