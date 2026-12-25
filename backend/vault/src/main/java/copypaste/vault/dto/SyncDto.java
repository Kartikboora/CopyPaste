package copypaste.vault.dto;

public class SyncDto {

    public record SyncMessage(
            String sender,
            String message
    ) {}

    public record VaultSyncMessage(
            String event
    ) {}

    public record ClipboardMessage(
            String content,
            String deviceName,
            String timestamp
    ) {}
}