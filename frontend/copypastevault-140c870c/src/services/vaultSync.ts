import { Client } from "@stomp/stompjs";
import { WS_BASE_URL } from "@/config/websocketConfig";

let vaultclient: Client;

export function connectVaultSync(
  onRefresh: () => void
) {

  vaultclient = new Client({

    brokerURL: `${WS_BASE_URL}/ws`,

    reconnectDelay: 5000,

    onConnect: () => {

      console.log(
        "Vault Sync Connected"
      );

      vaultclient.subscribe(
        "/topic/vault",
        (message) => {

          console.log(
            "Vault Refresh Received",
            message.body
          );

          onRefresh();

        }
      );

    },
  });

  vaultclient.activate();
}

export function sendVaultRefresh() {

  if (!vaultclient?.connected) {

    console.log(
      "Vault Sync NOT connected"
    );

    return;
  }

  console.log(
    "Sending Vault Refresh"
  );

  vaultclient.publish({

    destination:
      "/app/vault-sync",

    body: JSON.stringify({
      event: "REFRESH"
    }),

  });
}