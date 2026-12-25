import { useClipboard, useVault } from "@/lib/app-state";
export function ClipboardToast() {

  const {
    clipboard,
    setClipboard
  } = useClipboard();
  const { add } = useVault();

  if (!clipboard) return null;

  return (

    <div className="fixed bottom-6 right-6 z-50 w-80 rounded-xl border border-border bg-card p-4 shadow-lg">

      <h3 className="font-semibold">
        Clipboard Received
      </h3>

      <p className="text-sm text-muted-foreground mt-1">
        {clipboard.deviceName}
      </p>

      <div className="mt-3 text-sm break-words">
        {clipboard.content}
      </div>

     <div className="flex gap-2 mt-4">

  <button
    onClick={() =>
      navigator.clipboard.writeText(
        clipboard.content
      )
    }
    className="btn-primary px-3 py-1 rounded-md"
  >
    Copy
  </button>

  <button
    onClick={async () => {

      await add({

        title: "Clipboard",

        content:
          clipboard.content,

        type: "TEXT"

      });

      setClipboard(null);

    }}
    className="btn-primary px-3 py-1 rounded-md"
  >
    Save
  </button>

  <button
    onClick={() =>
      setClipboard(null)
    }
    className="btn-ghost px-3 py-1 rounded-md"
  >
    Dismiss
  </button>

</div>
    </div>
  );
}