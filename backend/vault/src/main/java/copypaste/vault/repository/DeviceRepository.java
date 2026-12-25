package copypaste.vault.repository;

import copypaste.vault.entity.Device;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DeviceRepository
        extends JpaRepository<Device, Long> {

    Optional<Device> findByUserIdAndDeviceName(
            Long userId,
            String deviceName
    );

    List<Device> findByUserId(Long userId);
}