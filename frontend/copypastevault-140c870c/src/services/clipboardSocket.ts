import { WS_BASE_URL } from "@/config/websocketConfig";
import { Client } from "@stomp/stompjs";

let clipboardClient: Client;

export function connectClipboardSocket(
  onClipboard: (
    content: string,
    deviceName: string
  ) => void
) {

  clipboardClient = new Client({

    brokerURL: `${WS_BASE_URL}/ws`,
    reconnectDelay: 5000,

    onConnect: () => {
         console.log(
    "Clipboard Connected"
  );
      clipboardClient.subscribe(
        "/topic/clipboard",
        (message) => {
            console.log(
    "Clipboard Received",
    message.body
  );

          const data =
            JSON.parse(message.body);

          onClipboard(
            data.content,
            data.deviceName
          );

        }
      );

    },
  });

  clipboardClient.activate();
}

export function sendClipboard(
  content: string,
  deviceName: string
) {

  console.log(
    "Clipboard Client Connected:",
    clipboardClient?.connected
  );

  if (!clipboardClient?.connected) {

    console.log(
      "Clipboard NOT connected"
    );

    return;
  }

  console.log(
    "Sending Clipboard"
  );

  clipboardClient.publish({

    destination: "/app/clipboard",

    body: JSON.stringify({

      content,
      deviceName,
      timestamp:
        new Date().toISOString(),

    }),

  });
}