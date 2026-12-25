package copypaste.vault.repository;

import copypaste.vault.entity.VaultFile;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VaultFileRepository extends JpaRepository<VaultFile, Long> {
}