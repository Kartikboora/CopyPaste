package copypaste.vault.controller;

import copypaste.vault.dto.VaultDto;
import copypaste.vault.entity.VaultItem;
import copypaste.vault.service.VaultService;

import java.io.IOException;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class VaultController {

    private final VaultService vaultService;

    public VaultController(VaultService vaultService) {
        this.vaultService = vaultService;
    }

    @PostMapping("/folders")
    public ResponseEntity<VaultDto.FolderResponse> createFolder(@RequestBody VaultDto.CreateFolderRequest request) {
        return ResponseEntity.ok(vaultService.createFolder(request));
    }

    @GetMapping("/folders")
    public ResponseEntity<List<VaultDto.FolderResponse>> getFolders() {
        return ResponseEntity.ok(vaultService.getFolders());
    }

    @PutMapping("/folders/{id}")
    public ResponseEntity<VaultDto.FolderResponse> renameFolder(
            @PathVariable Long id,
            @RequestBody VaultDto.RenameFolderRequest request) {
        return ResponseEntity.ok(vaultService.renameFolder(id, request.name()));
    }

    @DeleteMapping("/folders/{id}")
    public ResponseEntity<Void> deleteFolder(@PathVariable Long id) {
        vaultService.deleteFolder(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/folders/{folderId}/items")
    public ResponseEntity<List<VaultDto.VaultItemResponse>> getFolderItems(@PathVariable Long folderId) {
        List<VaultDto.VaultItemResponse> items = vaultService.getItemsByFolder(folderId).stream()
                .map(VaultDto.VaultItemResponse::from)
                .toList();
        return ResponseEntity.ok(items);
    }

    // ==========================================
    // VAULT ITEM ENDPOINTS (/api/vault/items)
    // ==========================================

    @PostMapping("/vault/items")
    public ResponseEntity<VaultDto.VaultItemResponse> createItem(@RequestBody VaultDto.CreateVaultItemRequest request) {
        VaultItem savedItem = vaultService.createItem(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(VaultDto.VaultItemResponse.from(savedItem));
    }

    @GetMapping("/vault/items/{id}")
    public ResponseEntity<VaultDto.VaultItemResponse> getItem(@PathVariable Long id) {
        VaultItem item = vaultService.getItemById(id);
        return ResponseEntity.ok(VaultDto.VaultItemResponse.from(item));
    }

    @GetMapping("/vault/users/{userId}/items")
    public ResponseEntity<List<VaultDto.VaultItemResponse>> getUserItems(@PathVariable Long userId) {
        List<VaultDto.VaultItemResponse> items = vaultService.getItemsByUserId(userId).stream()
                .map(VaultDto.VaultItemResponse::from)
                .toList();
        return ResponseEntity.ok(items);
    }

    @DeleteMapping("/vault/items/{id}")
    public ResponseEntity<Void> deleteItem(@PathVariable Long id) {
        vaultService.deleteItem(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/vault/items/{id}/files")
    public ResponseEntity<VaultDto.VaultFileResponse> uploadFile(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file) throws IOException {
        VaultDto.VaultFileResponse savedFile = vaultService.uploadFile(id, file);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedFile);
    }

    @PatchMapping("/vault/items/{id}/favorite")
    public ResponseEntity<Void> toggleFavorite(@PathVariable Long id) {
        vaultService.toggleFavorite(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/vault/items/{id}")
    public ResponseEntity<VaultDto.VaultItemResponse> updateItem(
            @PathVariable Long id,
            @RequestBody VaultDto.UpdateVaultItemRequest request) {
        VaultItem updatedItem = vaultService.updateItem(id, request);
        return ResponseEntity.ok(VaultDto.VaultItemResponse.from(updatedItem));
    }

    @PatchMapping("/vault/items/{id}/folder")
    public ResponseEntity<Void> moveItem(
            @PathVariable Long id,
            @RequestBody VaultDto.MoveItemRequest request) {
        vaultService.moveItem(id, request.folderId());
        return ResponseEntity.ok().build();
    }
}