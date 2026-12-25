package copypaste.vault.entity;

import copypaste.vault.model.ContentType;
import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonIgnore;

/**
 * Represents an item stored in the vault.
 * Mapped to the 'vault_items' table.
 */
@Entity
@Table(name = "vault_items")
public class VaultItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;

    // TEXT column allows for large content payloads without standard varchar limits
    @Column(columnDefinition = "TEXT")
    private String content;

    // Persist enum as a readable string instead of an integer sequence
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ContentType type;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
private Boolean favorite = false;

    // Link back to user 
    @ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "user_id")
@JsonIgnore
private User user;

@ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "folder_id")
private Folder folder;

    // Link down to files
    @OneToMany(mappedBy = "vaultItem", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<VaultFile> vaultFiles = new ArrayList<>();

    // --- Getters and Setters ---


public Boolean getFavorite() {
    return favorite;
}

public void setFavorite(Boolean favorite) {
    this.favorite = favorite;
}
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public ContentType getType() { return type; }
    public void setType(ContentType type) { this.type = type; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public List<VaultFile> getVaultFiles() { return vaultFiles; }
    public void setVaultFiles(List<VaultFile> vaultFiles) { this.vaultFiles = vaultFiles; }

    public Folder getFolder() { return folder; }
    public void setFolder(Folder folder) { this.folder = folder; }
}