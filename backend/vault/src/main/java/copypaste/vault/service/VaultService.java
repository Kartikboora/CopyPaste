package copypaste.vault.service;

import copypaste.vault.dto.VaultDto;
import copypaste.vault.entity.Folder;
import copypaste.vault.entity.User;
import copypaste.vault.entity.VaultFile;
import copypaste.vault.entity.VaultItem;
import copypaste.vault.repository.FolderRepository;
import copypaste.vault.repository.VaultFileRepository;
import copypaste.vault.repository.VaultItemRepository;
import copypaste.vault.security.CustomUserDetails;

import java.io.IOException;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class VaultService {

    private final VaultItemRepository vaultItemRepository;
    private final VaultFileRepository vaultFileRepository;
    private final FolderRepository folderRepository;
    private final S3Service s3Service;

    public VaultService(
            VaultItemRepository vaultItemRepository,
            VaultFileRepository vaultFileRepository,
            FolderRepository folderRepository,
            S3Service s3Service
    ) {
        this.vaultItemRepository = vaultItemRepository;
        this.vaultFileRepository = vaultFileRepository;
        this.folderRepository = folderRepository;
        this.s3Service = s3Service;
    }


    // FOLDER OPERATIONS
   

    public VaultDto.FolderResponse createFolder(VaultDto.CreateFolderRequest request) {
        User user = getAuthenticatedUser();
        Folder folder = new Folder();
        folder.setName(request.name());
        folder.setUser(user);

        Folder saved = folderRepository.save(folder);

        return new VaultDto.FolderResponse(saved.getId(), saved.getName(), 0L);
    }

    public List<VaultDto.FolderResponse> getFolders() {
        Long userId = getAuthenticatedUserId();

        return folderRepository.findByUserId(userId).stream()
                .map(f -> new VaultDto.FolderResponse(
                        f.getId(),
                        f.getName(),
                        vaultItemRepository.countByFolderId(f.getId())
                ))
                .toList();
    }

    public VaultDto.FolderResponse renameFolder(Long folderId, String name) {
        Long userId = getAuthenticatedUserId();

        Folder folder = folderRepository.findByIdAndUserId(folderId, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Folder not found"));

        folder.setName(name);
        folderRepository.save(folder);

        return new VaultDto.FolderResponse(
                folder.getId(),
                folder.getName(),
                vaultItemRepository.countByFolderId(folder.getId())
        );
    }

    public void deleteFolder(Long folderId) {
        Folder folder = folderRepository.findById(folderId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Folder not found"));

        List<VaultItem> items = vaultItemRepository.findByFolderId(folderId);

        for (VaultItem item : items) {
            item.setFolder(null);
        }

        vaultItemRepository.saveAll(items);
        folderRepository.delete(folder);
    }


    // VAULT ITEM OPERATIONS


    public VaultItem createItem(VaultDto.CreateVaultItemRequest request) {
        User currentUser = getAuthenticatedUser();

        if (!currentUser.getId().equals(request.userId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot create items for another user");
        }

        VaultItem item = new VaultItem();
        item.setUser(currentUser);
        item.setTitle(request.title());
        item.setContent(request.content());
        item.setType(request.type());

        if (request.folderId() != null) {
            Folder folder = folderRepository.findById(request.folderId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Folder not found"));
            item.setFolder(folder);
        }

        return vaultItemRepository.save(item);
    }

    public VaultItem getItemById(Long id) {
        Long currentUserId = getAuthenticatedUserId();
        return vaultItemRepository.findByIdAndUserId(id, currentUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Vault item not found"));
    }

    public List<VaultItem> getItemsByUserId(Long userId) {
        Long currentUserId = getAuthenticatedUserId();

        if (!currentUserId.equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot access another user's vault items");
        }

        return vaultItemRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<VaultItem> getItemsByFolder(Long folderId) {
        Long currentUserId = getAuthenticatedUserId();

        return vaultItemRepository.findByFolderIdOrderByCreatedAtDesc(folderId).stream()
                .filter(item -> item.getUser().getId().equals(currentUserId))
                .toList();
    }

    public VaultItem updateItem(Long id, VaultDto.UpdateVaultItemRequest request) {
        Long currentUserId = getAuthenticatedUserId();

        VaultItem item = vaultItemRepository.findByIdAndUserId(id, currentUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Vault item not found"));

        item.setTitle(request.title());
        item.setContent(request.content());

        return vaultItemRepository.save(item);
    }

    public void moveItem(Long itemId, Long folderId) {
        VaultItem item = vaultItemRepository.findById(itemId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Vault item not found"));

        Folder folder = folderRepository.findById(folderId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Folder not found"));

        item.setFolder(folder);
        vaultItemRepository.save(item);
    }

    public void toggleFavorite(Long id) {
        Long currentUserId = getAuthenticatedUserId();

        VaultItem item = vaultItemRepository.findByIdAndUserId(id, currentUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Vault item not found"));

        item.setFavorite(!item.getFavorite());
        vaultItemRepository.save(item);
    }

    public void deleteItem(Long id) {
        Long currentUserId = getAuthenticatedUserId();

        VaultItem item = vaultItemRepository.findByIdAndUserId(id, currentUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Vault item not found"));
        
        vaultItemRepository.delete(item);
    }

    
    // FILE OPERATIONS


    public VaultDto.VaultFileResponse uploadFile(Long vaultItemId, MultipartFile file) throws IOException {
        Long currentUserId = getAuthenticatedUserId();

        VaultItem item = vaultItemRepository.findByIdAndUserId(vaultItemId, currentUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Vault item not found"));

        String s3Url = s3Service.uploadFile(file, currentUserId);

        VaultFile vaultFile = new VaultFile();
        vaultFile.setVaultItem(item);
        vaultFile.setFileUrl(s3Url);
        vaultFile.setFileSize(file.getSize());

        VaultFile savedFile = vaultFileRepository.save(vaultFile);

        return new VaultDto.VaultFileResponse(
                savedFile.getId(),
                savedFile.getFileUrl(),
                savedFile.getFileSize(),
                file.getOriginalFilename()
        );
    }

    // HELPER METHODS

    private User getAuthenticatedUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        if (auth == null || !(auth.getPrincipal() instanceof CustomUserDetails details)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        if (details.getUser() == null || details.getUser().getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        return details.getUser();
    }

    private Long getAuthenticatedUserId() {
        return getAuthenticatedUser().getId();
    }
}