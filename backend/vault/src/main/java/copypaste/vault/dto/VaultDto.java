package copypaste.vault.dto;

import copypaste.vault.entity.VaultFile;
import copypaste.vault.entity.VaultItem;
import copypaste.vault.model.ContentType;

public class VaultDto {

    // ==========================================
    // REQUESTS
    // ==========================================

    public record CreateFolderRequest(
            String name
    ) {}

    public record RenameFolderRequest(
            String name
    ) {}

    public record CreateVaultItemRequest(
            Long userId,
            String title,
            String content,
            ContentType type,
            Long folderId
    ) {}

    public record UpdateVaultItemRequest(
            String title,
            String content
    ) {}

    public record MoveItemRequest(
            Long folderId
    ) {}

    // ==========================================
    // RESPONSES
    // ==========================================

    public record FolderResponse(
            Long id,
            String name,
            Long itemCount
    ) {}

    // Converted to a Record to remove the boilerplate!
    public record VaultFileResponse(
            Long id,
            String fileUrl,
            Long fileSize,
            String fileName
    ) {}

    public record VaultItemResponse(
            Long id,
            Long userId,
            String title,
            String content,
            String type,
            Boolean favorite,
            String createdAt,
            String fileName,
            String fileUrl,
            Long folderId,
            String folderName
    ) {
        public static VaultItemResponse from(VaultItem item) {
            String fileName = null;
            String fileUrl = null;

            if (item.getVaultFiles() != null && !item.getVaultFiles().isEmpty()) {
                VaultFile file = item.getVaultFiles().get(0);
                
                fileName = file.getFileUrl().substring(
                        file.getFileUrl().lastIndexOf("/") + 1
                );
                fileUrl = file.getFileUrl();
            }

            return new VaultItemResponse(
                    item.getId(),
                    item.getUser().getId(),
                    item.getTitle(),
                    item.getContent(),
                    item.getType().name(),
                    item.getFavorite(),
                    item.getCreatedAt().toString(),
                    fileName,
                    fileUrl,
                    item.getFolder() != null ? item.getFolder().getId() : null,
                    item.getFolder() != null ? item.getFolder().getName() : null
            );
        }
    }
}