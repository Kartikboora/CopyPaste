package copypaste.vault.entity;

import jakarta.persistence.*;

/**
 * Represents a file associated with a VaultItem.
 * Mapped to the 'files' table.
 */
@Entity
@Table(name = "files")
public class VaultFile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "file_url", nullable = false)
    private String fileUrl;

    @Column(name = "file_size")
    private Long fileSize;

    // Link back to the parent vault item
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vault_item_id")
    private VaultItem vaultItem;

    // --- Getters and Setters ---
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getFileUrl() { return fileUrl; }
    public void setFileUrl(String fileUrl) { this.fileUrl = fileUrl; }

    public Long getFileSize() { return fileSize; }
    public void setFileSize(Long fileSize) { this.fileSize = fileSize; }

    public VaultItem getVaultItem() { return vaultItem; }
    public void setVaultItem(VaultItem vaultItem) { this.vaultItem = vaultItem; }
}