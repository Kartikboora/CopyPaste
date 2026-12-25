package copypaste.vault.controller;

import copypaste.vault.dto.SyncDto;
import copypaste.vault.dto.SyncDto.ClipboardMessage;
import copypaste.vault.dto.SyncDto.SyncMessage;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;

@Controller
public class SyncController {

    // Vault Sync
    @MessageMapping("/vault-sync")
    @SendTo("/topic/vault")
    public SyncDto.VaultSyncMessage syncVault(SyncDto.VaultSyncMessage message) {
        return message;
    }

    // General Sync
    @MessageMapping("/sync")
    @SendTo("/topic/messages")
    public SyncMessage syncGeneral(SyncMessage message) {
        return message;
    }

    // Clipboard Sync
    @MessageMapping("/clipboard")
    @SendTo("/topic/clipboard")
    public ClipboardMessage syncClipboard(ClipboardMessage message) {
        return message;
    }
}