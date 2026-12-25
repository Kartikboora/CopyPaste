import {
  useMemo,
  useRef,
  useState,
  useEffect,
  type ChangeEvent
} from "react";
import { ExternalLink, Folder, FolderOpen, Menu} from "lucide-react";
import {
  connectClipboardSocket,
  sendClipboard
} from "@/services/clipboardSocket";
import {
  Sheet,
  SheetContent,
} from "@/components/ui/sheet";

import {
  ClipboardToast
}
from "@/components/ClipboardToast";


import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Vault,
  Inbox,
  Star,
  Settings,
  LogOut,
  Sun,
  Moon,
  Type,
  Link as LinkIcon,
  Code2,
  Upload,
  Plus,
  Copy,
  Check,
  Trash2,
  Search,
  Pencil,
  FileText,
Image as ImageIcon,
File as FileIcon,
FileVideo,
FileAudio,
FileArchive,
FileSpreadsheet,
Presentation,
} from "lucide-react";
import { useAuth, useClipboard, useClipboardSettings, useFolders, useTheme, useVault } from "@/lib/app-state";
import { api, type VaultItemType ,type ClipboardItem} from "@/config/apiConfig";
import type { VaultItem } from "@/types/vault";
import type { Device } from "@/config/apiConfig";
import {
  connectVaultSync
} from "@/services/vaultSync";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

  

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
type View = "all" | "favorites" | "settings";


export function VaultApp() {
  const {folders,createFolder,deleteFolder,renameFolder} = useFolders();
const [selectedFolder, setSelectedFolder] =
  useState<number | null>(null);
  const { session, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const { items, refreshItems } = useVault();
  const [view, setView] = useState<View>("all");
  const [query, setQuery] = useState("");
const { refreshFolders } = useFolders();
const [mobileOpen, setMobileOpen] = useState(false);
const {
  clipboard,
  setClipboard
} = useClipboard();
const {
  clipboardEnabled
} =
  useClipboardSettings();

  const filtered = useMemo(() => {
  let list = items;

  if (view === "favorites") {
    list = list.filter((i) => i.favorite);
  }

  if (selectedFolder !== null) {
    list = list.filter(
      (i) => i.folderId === selectedFolder
    );
  }

  if (query.trim()) {
    const q = query.toLowerCase();

    list = list.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        i.content.toLowerCase().includes(q)
    );
  }

  return [...list].sort(
    (a, b) => b.createdAt - a.createdAt
  );
}, [items, view, query, selectedFolder]);
useEffect(() => {

  connectVaultSync(
    async () => {

      await refreshItems();
      await refreshFolders();

    }
  );

}, []);
useEffect(() => {

  connectClipboardSocket(
    (content, deviceName) => {

      setClipboard({
        content,
        deviceName,
        timestamp: new Date().toISOString(),
      });
      setTimeout(
  () => {

    setClipboard(null);

  },
  5000
);

    }
  );

}, []);

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <aside className="hidden md:flex w-64 shrink-0 h-screen flex-col border-r border-sidebar-border bg-sidebar">
        <div className="px-5 py-5 flex items-center gap-2">
          <div className="size-9 rounded-lg flex items-center justify-center bg-primary text-primary-foreground">
            <Vault className="size-4" />
          </div>
          <div>
            <div className="font-semibold text-sm">CopyPasteVault</div>
            <div className="text-[11px] text-muted-foreground">Your private clipboard</div>
          </div>
        </div>

        <nav className="px-3 mt-2 flex flex-col gap-1 text-sm">

  <NavBtn
    icon={<Inbox className="size-4" />}
    active={view === "all"}
    onClick={() => {
      setView("all");
      setSelectedFolder(null);
    }}
  >
    All Items
    <span className="ml-auto text-xs text-muted-foreground">
      {items.length}
    </span>
  </NavBtn>

  <NavBtn
    icon={<Star className="size-4" />}
    active={view === "favorites"}
    onClick={() => {
      setView("favorites");
      setSelectedFolder(null);
    }}
  >
    Favorites
    <span className="ml-auto text-xs text-muted-foreground">
      {items.filter((i) => i.favorite).length}
    </span>
  </NavBtn>

  <NavBtn
    icon={<Settings className="size-4" />}
    active={view === "settings"}
    onClick={() => {
      setView("settings");
      setSelectedFolder(null);
    }}
  >
    Settings
  </NavBtn>

</nav>

{/* Folder Section */}

<div className="mt-6 px-3 flex-1 overflow-y-auto vault-scroll">

  <div className="flex items-center justify-between mb-3">

    <div className="text-xs uppercase text-muted-foreground">
      Folders ({folders.length})
    </div>

    <button
      onClick={async () => {

        const name =
          prompt("Folder name");

        if (!name?.trim()) return;

        await createFolder(name);

      }}
      className="text-xs text-primary"
    >
      + New
    </button>

  </div>

  {/* ALL FOLDERS */}

  <button
    onClick={() => {

      setSelectedFolder(null);

      setView("all");

    }}
    className={`
      w-full
      text-left
      px-3
      py-2.5
      rounded-md
      mb-2
      transition
      ${
        selectedFolder === null
          ? "bg-accent text-accent-foreground"
          : "hover:bg-muted"
      }
    `}
  >

    <div className="flex items-center gap-2">

      <FolderOpen className="size-4" />

      All Folders

    </div>

  </button>

  {/* USER FOLDERS */}

  {folders.map(folder => (

    <div
      key={folder.id}
      className="
        flex
        items-center
        rounded-md
        hover:bg-muted
        px-2
      "
    >

      <button
        onClick={() => {

          setSelectedFolder(folder.id);

          setView("all");

        }}
        className="
          flex-1
          py-2
          text-left
        "
      >

        <div className="flex items-center justify-between">

          <div className="flex items-center gap-2">

            <Folder className="size-4" />

            <span>
              {folder.name}
            </span>

          </div>

          <span className="text-xs text-muted-foreground">

            {folder.itemCount}

          </span>

        </div>

      </button>

      <div className="flex items-center gap-1">

        <button
          className="p-1"
          onClick={async () => {

            const newName =
              prompt(
                "Rename Folder",
                folder.name
              );

            if (!newName?.trim()) return;

            await renameFolder(
              folder.id,
              newName
            );

          }}
        >
          <Pencil className="size-3" />
        </button>

        <button
          className="p-1"
          onClick={async () => {

            if (
              !confirm(
                `Delete folder "${folder.name}"?\n\nAll items will be moved to No Folder.`
              )
            ) {
              return;
            }

            await deleteFolder(
              folder.id
            );

          }}
        >
          <Trash2 className="size-3" />
        </button>

      </div>

    </div>

  ))}

</div>

        <div className="mt-auto p-3 border-t border-sidebar-border">
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="size-8 rounded-full bg-accent text-accent-foreground flex items-center justify-center text-sm font-medium">
              {session?.name?.[0]?.toUpperCase() ?? "U"}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium truncate">{session?.name}</div>
              <div className="text-[11px] text-muted-foreground truncate">{session?.email}</div>
            </div>
          </div>
          <button
            onClick={logout}
            className="btn-ghost mt-1 w-full flex items-center gap-2 px-2 py-2 rounded-md text-sm"
          >
            <LogOut className="size-4" />
            Logout
          </button>
        </div>
      </aside>
       <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 p-0">
           <div className="px-5 py-5 flex items-center gap-2">
          <div className="size-9 rounded-lg flex items-center justify-center bg-primary text-primary-foreground">
            <Vault className="size-4" />
          </div>
          <div>
            <div className="font-semibold text-sm">CopyPasteVault</div>
            <div className="text-[11px] text-muted-foreground">Your private clipboard</div>
          </div>
        </div>

        <nav className="px-3 mt-2 flex flex-col gap-1 text-sm">

  <NavBtn
    icon={<Inbox className="size-4" />}
    active={view === "all"}
    onClick={() => {
      setView("all");
      setSelectedFolder(null);
    }}
  >
    All Items
    <span className="ml-auto text-xs text-muted-foreground">
      {items.length}
    </span>
  </NavBtn>

  <NavBtn
    icon={<Star className="size-4" />}
    active={view === "favorites"}
    onClick={() => {
      setView("favorites");
      setSelectedFolder(null);
    }}
  >
    Favorites
    <span className="ml-auto text-xs text-muted-foreground">
      {items.filter((i) => i.favorite).length}
    </span>
  </NavBtn>

  <NavBtn
    icon={<Settings className="size-4" />}
    active={view === "settings"}
    onClick={() => {
      setView("settings");
      setSelectedFolder(null);
    }}
  >
    Settings
  </NavBtn>

</nav>

{/* Folder Section */}

<div className="mt-6 px-3 flex-1 overflow-y-auto vault-scroll">

  <div className="flex items-center justify-between mb-3">

    <div className="text-xs uppercase text-muted-foreground">
      Folders ({folders.length})
    </div>

    <button
      onClick={async () => {

        const name =
          prompt("Folder name");

        if (!name?.trim()) return;

        await createFolder(name);

      }}
      className="text-xs text-primary"
    >
      + New
    </button>

  </div>

  {/* ALL FOLDERS */}

  <button
    onClick={() => {

      setSelectedFolder(null);

      setView("all");

    }}
    className={`
      w-full
      text-left
      px-3
      py-2.5
      rounded-md
      mb-2
      transition
      ${
        selectedFolder === null
          ? "bg-accent text-accent-foreground"
          : "hover:bg-muted"
      }
    `}
  >

    <div className="flex items-center gap-2">

      <FolderOpen className="size-4" />

      All Folders

    </div>

  </button>

  {/* USER FOLDERS */}

  {folders.map(folder => (

    <div
      key={folder.id}
      className="
        flex
        items-center
        rounded-md
        hover:bg-muted
        px-2
      "
    >

      <button
        onClick={() => {

          setSelectedFolder(folder.id);

          setView("all");

        }}
        className="
          flex-1
          py-2
          text-left
        "
      >

        <div className="flex items-center justify-between">

          <div className="flex items-center gap-2">

            <Folder className="size-4" />

            <span>
              {folder.name}
            </span>

          </div>

          <span className="text-xs text-muted-foreground">

            {folder.itemCount}

          </span>

        </div>

      </button>

      <div className="flex items-center gap-1">

        <button
          className="p-1"
          onClick={async () => {

            const newName =
              prompt(
                "Rename Folder",
                folder.name
              );

            if (!newName?.trim()) return;

            await renameFolder(
              folder.id,
              newName
            );

          }}
        >
          <Pencil className="size-3" />
        </button>

        <button
          className="p-1"
          onClick={async () => {

            if (
              !confirm(
                `Delete folder "${folder.name}"?\n\nAll items will be moved to No Folder.`
              )
            ) {
              return;
            }

            await deleteFolder(
              folder.id
            );

          }}
        >
          <Trash2 className="size-3" />
        </button>

      </div>

    </div>

  ))}

</div>

        <div className="mt-auto p-3 border-t border-sidebar-border">
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="size-8 rounded-full bg-accent text-accent-foreground flex items-center justify-center text-sm font-medium">
              {session?.name?.[0]?.toUpperCase() ?? "U"}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium truncate">{session?.name}</div>
              <div className="text-[11px] text-muted-foreground truncate">{session?.email}</div>
            </div>
          </div>
          <button
            onClick={logout}
            className="btn-ghost mt-1 w-full flex items-center gap-2 px-2 py-2 rounded-md text-sm"
          >
            <LogOut className="size-4" />
            Logout
          </button>
        </div>
        </SheetContent>
    </Sheet>
      <main className="flex-1 h-screen overflow-hidden flex flex-col ">
        <header className="sticky top-0 z-20 backdrop-blur bg-background/80 border-b border-border">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-3">
            <button
    className="md:hidden"
    onClick={() => setMobileOpen(true)}
>
    <Menu className="h-5 w-5" />
</button>
            <h1 className="text-lg font-semibold capitalize">{view}</h1>
            <div className="ml-auto flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-md border border-border bg-input/40 text-sm">
                <Search className="size-3.5 text-muted-foreground" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search vault..."
                  className="bg-transparent outline-none w-44"
                />
              </div>

  <button
    onClick={toggle}
  ></button>
              <button
                onClick={toggle}
                className="btn-ghost p-2 rounded-md border border-border"
                aria-label="Toggle theme"
              >
                {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
              </button>
            </div>
          </div>

          {view !== "settings" && <Composer />}
        </header>

        <div className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-6 overflow-hidden flex flex-col">
          
          {view === "settings" ? (
             <div className="vault-scroll flex-1 overflow-y-auto pb-10">
            <SettingsPanel />
            </div>
            
          ) : filtered.length === 0 ? (
            <EmptyState query={query} />
          ) : (
            <div className=" vault-scroll flex-1 overflow-y-auto space-y-4 pr-2 pb-6">

  {filtered.map(item => (

    <VaultCard
      key={item.id}
      item={item}
    />

  ))}

</div>
          )}
        </div>
      </main>
      <ClipboardToast />
    </div>
  );
}

function NavBtn({
  icon,
  active,
  onClick,
  children,
}: {
  icon: React.ReactNode;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-3 py-2 rounded-md text-left transition ${
        active
          ? "bg-accent text-accent-foreground font-medium"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      }`}
    >
      {icon}
      {children}
    </button>
  );
}
function SidebarPanel() {
    return (
        <></>
    );
}
function formatFileSize(bytes?: number) {

    if (!bytes) return "";

    if (bytes < 1024)
        return bytes + " B";

    if (bytes < 1024 * 1024)
        return (bytes / 1024).toFixed(1) + " KB";

    if (bytes < 1024 * 1024 * 1024)
        return (bytes / (1024 * 1024)).toFixed(1) + " MB";

    return (bytes / (1024 * 1024 * 1024)).toFixed(1) + " GB";
}

// ---------- Composer ----------

function Composer() {
  const { folders } = useFolders();
  const { add } = useVault();
  const [content, setContent] = useState("");
  const [type, setType] = useState<VaultItemType>("TEXT");
  const fileRef = useRef<HTMLInputElement>(null);
  const [pendingFile, setPendingFile] =  useState<File | null>(null);
  const [folderId, setFolderId] =useState<number>();
  const { session } = useAuth();

  function detectType(v: string): VaultItemType {
    if (/^https?:\/\/\S+$/i.test(v.trim())) return "LINK";
    if (/[\{\};]|function|const |=>|class /.test(v) && v.includes("\n")) return "CODE";
    return "TEXT";
  }
  function getFileIcon(file: File) {
    const name = file.name.toLowerCase();

    if (file.type.startsWith("image/"))
        return <ImageIcon className="size-5 text-green-500" />;

    if (file.type.startsWith("video/"))
        return <FileVideo className="size-5 text-blue-500" />;

    if (file.type.startsWith("audio/"))
        return <FileAudio className="size-5 text-purple-500" />;

    if (name.endsWith(".pdf"))
        return <FileText className="size-5 text-red-500" />;

    if (
        name.endsWith(".doc") ||
        name.endsWith(".docx")
    )
        return <FileText className="size-5 text-blue-600" />;

    if (
        name.endsWith(".xls") ||
        name.endsWith(".xlsx") ||
        name.endsWith(".csv")
    )
        return <FileSpreadsheet className="size-5 text-green-600" />;

    if (
        name.endsWith(".ppt") ||
        name.endsWith(".pptx")
    )
        return <Presentation className="size-5 text-orange-500" />;

    if (
        name.endsWith(".zip") ||
        name.endsWith(".rar") ||
        name.endsWith(".7z")
    )
        return <FileArchive className="size-5 text-yellow-600" />;

    return <FileIcon className="size-5 text-primary" />;
}

  function onChange(v: string) {
    setContent(v);
    if (!pendingFile) setType(detectType(v));
  }

  function pickFile(
  e: ChangeEvent<HTMLInputElement>
) {
  const file = e.target.files?.[0];

  if (!file) return;

  setPendingFile(file);

  const isImage =
    file.type.startsWith("image/");

  setType(
    isImage
      ? "IMAGE"
      : "FILE"
  );

  setContent(file.name);
}

  async function submit() {
    if (!content.trim() && !pendingFile) return;
    const title = pendingFile?.name ?? content.split("\n")[0].slice(0, 60);
    await add({
  title,
  content,
  type,
  file: pendingFile?? undefined,
  folderId,

});
sendClipboard(
  content,
  navigator.userAgent
);
    setContent("");
    setPendingFile(null);
    setType("TEXT");
    if (fileRef.current) fileRef.current.value = "";
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pb-4">
      <div className="glass-card rounded-xl p-3 shadow-sm">
        <textarea
  value={content}
  onChange={(e) => onChange(e.target.value)}
  placeholder="Paste anything — text, a link, or a code snippet..."
  rows={3}
  className="w-full bg-transparent outline-none resize-none text-sm placeholder:text-muted-foreground"
/>

{
  pendingFile && (
    <div className="mt-3 flex items-center justify-between rounded-lg border bg-muted/40 px-3 py-2">

     <div className="flex items-center gap-2 overflow-hidden">

    <div className="shrink-0">
        {getFileIcon(pendingFile)}
    </div>

    <div className="min-w-0">

        <div className="truncate text-sm font-medium">
            {pendingFile.name}
        </div>

        <div className="text-xs text-muted-foreground">
            {formatFileSize(pendingFile.size)}
        </div>

    </div>

</div>
      <button
        onClick={() => {
          setPendingFile(null);
          setContent("");

          if (fileRef.current) {
            fileRef.current.value = "";
          }

          setType("TEXT");
        }}
        className="text-muted-foreground hover:text-destructive"
      >
        <Trash2 className="size-4" />
      </button>

    </div>
  )
}
<div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border">
          <TypeBtn active={type === "TEXT"} onClick={() => setType("TEXT")} icon={<Type className="size-3.5" />}>
            Text
          </TypeBtn>
          <TypeBtn active={type === "LINK"} onClick={() => setType("LINK")} icon={<LinkIcon className="size-3.5" />}>
            Link
          </TypeBtn>
          <TypeBtn active={type === "CODE"} onClick={() => setType("CODE")} icon={<Code2 className="size-3.5" />}>
            Code
          </TypeBtn>
          <button
            onClick={() => fileRef.current?.click()}
            className="chip bg-muted text-muted-foreground hover:text-foreground transition"
          >
            <Upload className="size-3.5" />
            File
          </button>
          <input
    ref={fileRef}
    type="file"
    multiple={false}
    hidden
    onChange={pickFile}
/>
          <Select
  value={folderId?.toString() ?? "none"}
  onValueChange={(value) =>
    setFolderId(
      value === "none"
        ? undefined
        : Number(value)
    )
  }
>

  <SelectTrigger className="w-[150px]">

    <SelectValue placeholder="Folder" />

  </SelectTrigger>

  <SelectContent>

    <SelectItem value="none">
      No Folder
    </SelectItem>

    {folders.map(folder => (

      <SelectItem
        key={folder.id}
        value={folder.id.toString()}
      >
        {folder.name}
      </SelectItem>

    ))}

  </SelectContent>

</Select>
<button
    onClick={async () => {
        try {
            const text = await navigator.clipboard.readText();

            const deviceName =
                navigator.userAgent.includes("Brave")
                    ? "Brave Browser"
                    : "Chrome Browser";

            if (!text.trim()) {
                alert("Clipboard is empty");
                return;
            }

            sendClipboard(text, deviceName);

        } catch {
            alert("Clipboard permission denied");
        }
    }}
    className="chip bg-muted text-muted-foreground hover:text-foreground transition"
>
    Sync Clipboard
</button>
          <button
            onClick={submit}
            disabled={!content.trim() && !pendingFile}
            className="btn-primary ml-auto flex items-center gap-1.5 text-sm font-medium px-4 py-1.5 rounded-md disabled:opacity-50"
          >
            <Plus className="size-4" />
            Add to Vault
          </button>
        </div>
      </div>
    </div>
  );
}

function TypeBtn({
  active,
  onClick,
  icon,
  children,
}: {
  active?: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`chip transition ${
        active
          ? "bg-primary text-primary-foreground"
          : "bg-muted text-muted-foreground hover:text-foreground"
      }`}
    >
      {icon}
      {children}
    </button>
  );
}

// ---------- Cards ----------

const TYPE_META: Record<
  VaultItemType,
  { label: string; icon: React.ReactNode; tone: string }
> = {
  TEXT: { label: "Text", icon: <Type className="size-3" />, tone: "bg-accent text-accent-foreground" },
  LINK: { label: "Link", icon: <LinkIcon className="size-3" />, tone: "bg-primary/15 text-primary" },
  CODE: { label: "Code", icon: <Code2 className="size-3" />, tone: "bg-brand/20 text-brand" },
  FILE: { label: "File", icon: <FileIcon className="size-3" />, tone: "bg-muted text-foreground" },
  IMAGE: { label: "Image", icon: <ImageIcon className="size-3" />, tone: "bg-success/20 text-success" },
};
function getVaultFileIcon(item: VaultItem) {

    const name = (item.fileName ?? "").toLowerCase();

    if (item.type === "IMAGE")
        return <ImageIcon className="size-5 text-green-500"/>;

    if (
        name.endsWith(".pdf")
    )
        return <FileText className="size-5 text-red-500"/>;

    if (
        name.endsWith(".doc") ||
        name.endsWith(".docx")
    )
        return <FileText className="size-5 text-blue-600"/>;

    if (
        name.endsWith(".xls") ||
        name.endsWith(".xlsx") ||
        name.endsWith(".csv")
    )
        return <FileSpreadsheet className="size-5 text-green-600"/>;

    if (
        name.endsWith(".ppt") ||
        name.endsWith(".pptx")
    )
        return <Presentation className="size-5 text-orange-500"/>;

    if (
        name.endsWith(".zip") ||
        name.endsWith(".rar") ||
        name.endsWith(".7z")
    )
        return <FileArchive className="size-5 text-yellow-600"/>;

    if (
        name.endsWith(".mp4") ||
        name.endsWith(".mov") ||
        name.endsWith(".avi") ||
        name.endsWith(".mkv")
    )
        return <FileVideo className="size-5 text-blue-500"/>;

    if (
        name.endsWith(".mp3") ||
        name.endsWith(".wav") ||
        name.endsWith(".ogg")
    )
        return <FileAudio className="size-5 text-purple-500"/>;

    return <FileIcon className="size-5"/>;
}
function getVaultBadge(item: VaultItem): string {

    if (item.type === "TEXT") return "TEXT";
    if (item.type === "LINK") return "LINK";
    if (item.type === "CODE") return "CODE";
    if (item.type === "IMAGE") return "IMAGE";

    const name = (item.fileName ?? "").toLowerCase();

    if (name.endsWith(".pdf")) return "PDF";

    if (
        name.endsWith(".doc") ||
        name.endsWith(".docx")
    )
        return "WORD";

    if (
        name.endsWith(".xls") ||
        name.endsWith(".xlsx") ||
        name.endsWith(".csv")
    )
        return "EXCEL";

    if (
        name.endsWith(".ppt") ||
        name.endsWith(".pptx")
    )
        return "PPT";

    if (
        name.endsWith(".zip") ||
        name.endsWith(".rar") ||
        name.endsWith(".7z")
    )
        return "ZIP";

    if (
        name.endsWith(".mp4") ||
        name.endsWith(".avi") ||
        name.endsWith(".mov")
    )
        return "VIDEO";

    if (
        name.endsWith(".mp3") ||
        name.endsWith(".wav")
    )
        return "AUDIO";

    return "FILE";
}
function VaultCard({ item }: { item: VaultItem }) {
  const {
    remove,
    toggleFavorite,
    update,
  } = useVault();
  const {
  moveItem
} = useVault();

const {
  folders
} = useFolders();
  const [copied, setCopied] =
    useState(false);

  const [editing, setEditing] =
    useState(false);

  const [editTitle, setEditTitle] =
    useState(item.title);

  const [editContent, setEditContent] =
    useState(item.content);

  const meta = TYPE_META[item.type];

  async function copy() {
    try {
      await navigator.clipboard.writeText(
        item.content
      );

      setCopied(true);

      setTimeout(
        () => setCopied(false),
        1400
      );
    } catch {}
  }

  async function saveEdit() {
    await update(
      item.id,
      editTitle,
      editContent
    );

    setEditing(false);
  }

  return (
    <>
      <article className="glass-card rounded-xl p-4 group transition hover:border-primary/40">

        <header className="flex items-start gap-2 mb-2">
          <span className={`chip ${meta.tone}`}>
            {meta.icon}
            {getVaultBadge(item)}
          </span>

          <div className="flex-1 min-w-0">

  <h3
    className="font-medium text-sm truncate"
    title={item.title}
  >
    {item.title}
  </h3>

  {item.folderName && (
    <div className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
      <Folder className="size-3" />
      {item.folderName}
    </div>
  )}

</div>

          <span className="text-[11px] text-muted-foreground shrink-0">
            {new Date(
              item.createdAt
            ).toLocaleString(undefined, {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </header>

        <div className="text-sm">
  {item.type === "CODE" ? (
    <pre className="bg-muted/60 rounded-md p-3 overflow-x-auto text-xs">
      <code className="font-mono">
        {item.content}
      </code>
    </pre>

  ) : item.type === "LINK" ? (

    <a
      href={item.content}
      target="_blank"
      rel="noreferrer"
      className="text-primary underline underline-offset-2 break-all"
    >
      {item.content}
    </a>

  ) : item.type === "IMAGE" || item.type === "FILE" ? (

<div
    onClick={() =>
        window.open(
            item.fileUrl!,
            "_blank",
            "noopener,noreferrer"
        )
    }
    className="
        flex
        items-center
        justify-between
        rounded-lg
        border
        bg-muted/30
        px-3
        py-3
        cursor-pointer
        hover:bg-accent/70
        hover:border-primary/40
        hover:shadow-md
        transition-all
        duration-200
    "
>

    <div className="flex items-center gap-3 min-w-0">

        {getVaultFileIcon(item)}

        <div className="min-w-0">

            <p className="font-medium truncate">
                {item.fileName ?? item.title}
            </p>

            <p className="text-xs text-muted-foreground">
                Click Open to preview
            </p>

        </div>

    </div>

    <button
    onClick={(e) => {
    e.stopPropagation();
        window.open(
            item.fileUrl!,
            "_blank",
            "noopener,noreferrer"
        )
    }}
    className="btn-primary flex items-center gap-1 px-3 py-1 rounded-md text-xs"
>
    <ExternalLink className="size-3.5" />
    Open
</button>

</div>

  ) : (

    <p className="whitespace-pre-wrap break-words text-foreground/90">
      {item.content}
    </p>

  )}
</div>
<div className="mt-3">

  <label className="text-xs text-muted-foreground mb-2 block">
    Move to Folder
  </label>

  <Select
  value={
    item.folderId
      ? item.folderId.toString()
      : "none"
  }
  onValueChange={async (value) => {

    await moveItem(
      item.id,
      value === "none"
        ? 0
        : Number(value)
    );

  }}
>

  <SelectTrigger className="w-full">

    <SelectValue />

  </SelectTrigger>

  <SelectContent>

    <SelectItem value="none">
      No Folder
    </SelectItem>

    {folders.map(folder => (

      <SelectItem
        key={folder.id}
        value={folder.id.toString()}
      >
       {folder.name}
      </SelectItem>

    ))}

  </SelectContent>

</Select>

</div>
        <footer className="mt-3 pt-3 border-t border-border flex items-center gap-1">

          <button
            onClick={copy}
            className="btn-ghost flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-md"
          >
            {copied ? (
              <>
                <Check className="size-3.5 text-success" />
                <span className="text-success">
                  Copied!
                </span>
              </>
            ) : (
              <>
                <Copy className="size-3.5" />
                Copy
              </>
            )}
          </button>

          <button
            onClick={() =>
              toggleFavorite(item.id)
            }
            className="btn-ghost flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-md"
          >
            <Star
              className={`size-3.5 ${
                item.favorite
                  ? "fill-current text-brand"
                  : ""
              }`}
            />
          </button>

          <button
            onClick={() =>
              setEditing(true)
            }
            className="btn-ghost flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-md"
          >
            <Pencil className="size-3.5" />
          </button>

          <button
            onClick={() =>
              remove(item.id)
            }
            className="btn-ghost ml-auto flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-md text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="size-3.5" />
          </button>

        </footer>
      </article>

      <Dialog
        open={editing}
        onOpenChange={setEditing}
      >
        <DialogContent>

          <DialogHeader>
            <DialogTitle>
              Edit Vault Item
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-3">

            <Input
              value={editTitle}
              onChange={(e) =>
                setEditTitle(
                  e.target.value
                )
              }
            />

            <Textarea
              rows={6}
              value={editContent}
              onChange={(e) =>
                setEditContent(
                  e.target.value
                )
              }
            />

            <button
              onClick={saveEdit}
              className="btn-primary w-full py-2 rounded-md"
            >
              Save Changes
            </button>

          </div>

        </DialogContent>
      </Dialog>
    </>
  );
}

function EmptyState({ query }: { query: string }) {
  return (
    <div className="text-center py-20">
      <div className="size-14 mx-auto rounded-2xl bg-muted flex items-center justify-center text-muted-foreground">
        <Inbox className="size-6" />
      </div>
      <h3 className="mt-4 font-semibold">
        {query ? "No matches" : "Your vault is empty"}
      </h3>
      <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
        {query
          ? "Try a different search term."
          : "Paste something above to save your first snippet. Text, links, code and files all welcome."}
      </p>
    </div>
  );
}

function SettingsPanel() {

  const {

  clipboardEnabled,

  setClipboardEnabled

} =
  useClipboardSettings();
  const { theme, toggle } = useTheme();
  const { session } = useAuth();

  const [devices, setDevices] =
    useState<Device[]>([]);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {

    async function loadDevices() {

      try {

        const data =
          await api.getDevices();

        setDevices(data);

      } catch (err) {

        console.error(
          "Failed loading devices",
          err
        );

      } finally {

        setLoading(false);

      }
    }

    loadDevices();

  }, []);

  const latestDeviceId =
    devices.length > 0
      ? [...devices]
          .sort(
            (a, b) =>
              new Date(
                b.lastActive
              ).getTime() -
              new Date(
                a.lastActive
              ).getTime()
          )[0].id
      : null;

  return (
    <div className="space-y-6">

      {/* Account */}

      <section className="glass-card rounded-xl p-5">

        <h2 className="font-semibold">
          Account
        </h2>

        <p className="text-sm text-muted-foreground mt-1">
          Signed in as {session?.email}
        </p>

      </section>

      {/* Theme */}

      <section className="glass-card rounded-xl p-5 flex items-center justify-between">

        <div>

          <h2 className="font-semibold">
            Appearance
          </h2>

          <p className="text-sm text-muted-foreground mt-1">

            Currently using{" "}

            <span className="font-medium">
              {theme}
            </span>

            {" "}mode.

          </p>

        </div>

        <button
          onClick={toggle}
          className="btn-primary text-sm px-4 py-2 rounded-md"
        >
          Switch to{" "}
          {theme === "dark"
            ? "Light"
            : "Dark"}
        </button>

      </section>

      {/* Devices */}

      <section className="glass-card rounded-xl p-5">

        <h2 className="font-semibold">
          Devices
        </h2>

        <p className="text-sm text-muted-foreground mt-1">
          Devices currently connected
          to your vault.
        </p>

        {loading ? (

          <div className="mt-4 text-sm text-muted-foreground">
            Loading devices...
          </div>

        ) : devices.length === 0 ? (

          <div className="mt-4 text-sm text-muted-foreground">
            No devices found.
          </div>

        ) : (

          <div className="mt-4 space-y-3">

            {devices.map((device) => (

              <div
                key={device.id}
                className="border border-border rounded-lg p-3 flex items-center justify-between"
              >

                <div>

                  <div className="font-medium">
  {device.deviceType}
</div>

<div className="text-sm text-muted-foreground">
  {device.browser}
</div>

                  <div className="text-xs text-muted-foreground mt-1">

                    Last Active:{" "}

                    {new Date(
                      device.lastActive
                    ).toLocaleString()}

                  </div>

                </div>

                {device.id ===
                  latestDeviceId && (

                  <span className="bg-green-500/15 text-green-600 text-xs px-2 py-1 rounded-full">
                    Active Now
                  </span>

                )}

              </div>

            ))}

          </div>

        )}

      </section>

      {/* About */}

      <section className="glass-card rounded-xl p-5">

        <h2 className="font-semibold">
          About
        </h2>

        <p className="text-sm text-muted-foreground mt-1">
          CopyPasteVault
          with cloud file storage,
          device tracking,
          favorites and editing.
        </p>

      </section>
</div>
  );
}
