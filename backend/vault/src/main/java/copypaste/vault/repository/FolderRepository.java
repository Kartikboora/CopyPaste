package copypaste.vault.repository;

import copypaste.vault.entity.Folder;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FolderRepository
        extends JpaRepository<Folder, Long> {

    List<Folder> findByUserId(Long userId);

    java.util.Optional<Folder> findByIdAndUserId(
            Long id,
            Long userId
    );
}