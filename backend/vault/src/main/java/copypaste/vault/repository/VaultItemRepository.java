package copypaste.vault.repository;

import copypaste.vault.entity.VaultItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface VaultItemRepository extends JpaRepository<VaultItem, Long> {
    List<VaultItem> findByUserIdOrderByCreatedAtDesc(Long userId);
    java.util.Optional<VaultItem> findByIdAndUserId(Long id, Long userId);
    List<VaultItem> findByFolderIdOrderByCreatedAtDesc(Long folderId);
    long countByFolderId(Long folderId);
    List<VaultItem> findByFolderId(Long folderId);
}
