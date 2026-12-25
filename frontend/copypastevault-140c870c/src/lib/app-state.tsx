import { createContext,Dispatch, SetStateAction, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { UserSession, VaultItem } from "@/types/vault";
import type {
  VaultItemType,
  ClipboardItem
} from "@/config/apiConfig";
import { api } from "@/config/apiConfig";
import type { Folder } from "@/types/folder";
import { sendVaultRefresh } from "@/services/vaultSync";
const CLIPBOARD_KEY ="cpv.clipboard.enabled";

const SESSION_KEY = "cpv.session";
const THEME_KEY = "cpv.theme";



// ---------- Theme ----------
type Theme = "dark" | "light";

interface ThemeCtx {
  theme: Theme;
  toggle: () => void;
}

const ThemeContext = createContext<ThemeCtx | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const stored = (typeof window !== "undefined" && localStorage.getItem(THEME_KEY)) as Theme | null;
    if (stored) setTheme(stored);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const value = useMemo<ThemeCtx>(
    () => ({ theme, toggle: () => setTheme((t) => (t === "dark" ? "light" : "dark")) }),
    [theme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}

// ---------- Auth ----------
interface AuthCtx {
  session: UserSession | null;
  login: (s: UserSession) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<UserSession | null>(null);

  useEffect(() => {
    const raw = typeof window !== "undefined" && localStorage.getItem(SESSION_KEY);
    if (raw) {
      try {
        setSession(JSON.parse(raw));
      } catch {}
    }
  }, []);

  const value = useMemo<AuthCtx>(
    () => ({
      session,
      login: (s) => {
        localStorage.setItem(SESSION_KEY, JSON.stringify(s));
        setSession(s);
      },
      logout: () => {
        localStorage.removeItem(SESSION_KEY);
        setSession(null);
      },
    }),
    [session]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
//----------foldder-------------
interface FolderCtx {
  folders: Folder[];
  createFolder: (
    name: string
  ) => Promise<void>;
  renameFolder:(
  id:number,
  name:string
)=>Promise<void>;

deleteFolder:(
  id:number
)=>Promise<void>;

refreshFolders: () => Promise<void>;
}
const FolderContext =
  createContext<FolderCtx | null>(null);

interface ClipboardCtx {

  clipboard:
    ClipboardItem | null;

  setClipboard:
    (
      item: ClipboardItem | null
    ) => void;
}
const ClipboardContext =
  createContext<
    ClipboardCtx | null
  >(null);

export function ClipboardProvider({
  children
}: {
  children: ReactNode;
}) {

  const [clipboard,setClipboard] = useState<ClipboardItem | null>(null);

  return (

    <ClipboardContext.Provider
      value={{
        clipboard,
        setClipboard
      }}
    >

      {children}

    </ClipboardContext.Provider>

  );
}
export function useClipboard() {

  const ctx =
    useContext(
      ClipboardContext
    );

  if (!ctx) {

    throw new Error(
      "useClipboard must be inside ClipboardProvider"
    );
  }

  return ctx;
}
interface ClipboardSettingsCtx {

  clipboardEnabled: boolean;

  setClipboardEnabled:
    Dispatch<
      SetStateAction<boolean>
    >;
}
const ClipboardSettingsContext =
  createContext<
    ClipboardSettingsCtx | null
  >(null);
export function ClipboardSettingsProvider({
  children,
}: {
  children: ReactNode;
}) {

  const [
    clipboardEnabled,
    setClipboardEnabled
  ] = useState(false);

  useEffect(() => {

    const stored =
      localStorage.getItem(
        "cpv.clipboard.sync"
      );

    if (stored) {

      setClipboardEnabled(
        stored === "true"
      );

    }

  }, []);

  useEffect(() => {

    localStorage.setItem(

      "cpv.clipboard.sync",

      String(
        clipboardEnabled
      )

    );

  }, [
    clipboardEnabled
  ]);

  return (

    <ClipboardSettingsContext.Provider

      value={{

        clipboardEnabled,

        setClipboardEnabled

      }}

    >

      {children}

    </ClipboardSettingsContext.Provider>

  );
}
  export function useClipboardSettings() {

  const ctx =
    useContext(
      ClipboardSettingsContext
    );

  if (!ctx) {

    throw new Error(
      "useClipboardSettings must be used inside ClipboardSettingsProvider"
    );
  }

  return ctx;
}
// ---------- Vault items ----------

interface VaultCtx {
  items: VaultItem[];
  
  add: (input: {
  title: string;
  content: string;
  type: VaultItemType;
  file?: File;
  folderId?: number;
}) => Promise<void>;

  remove: (id: number) => Promise<void>;

  update: (
  id: number,
  title: string,
  content: string
) => Promise<void>;

  toggleFavorite: (id: number) => void;
  moveItem:(
  itemId:number,
  folderId:number
)=>Promise<void>;
refreshItems: () => Promise<void>;

}
const VaultContext = createContext<VaultCtx | null>(null);

export function VaultProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { session } = useAuth();

  const [items, setItems] = useState<VaultItem[]>([]);
  const {
  refreshFolders
} = useFolders();
  async function loadItems() {
    if (!session?.userId) {
      setItems([]);
      return;
    }

    try {
      const backendItems =
        await api.listVaultItems(session.userId);

      const mapped: VaultItem[] =
backendItems.map((item) => ({
  id: item.id,
  userId: item.userId,
  title: item.title,
  content: item.content,
  type: item.type,
  createdAt: new Date(item.createdAt).getTime(),
  favorite: item.favorite ?? false,
  fileName: item.fileName,
  fileUrl: item.fileUrl,
  folderId: item.folderId,
folderName: item.folderName,
}));

      setItems(mapped);
    } catch (err) {
      console.error("Failed loading vault items", err);
    }
  }

  useEffect(() => {
    loadItems();
  }, [session?.userId]);

  const value = useMemo<VaultCtx>(
    () => ({
      items,
      refreshItems: loadItems,

      add: async ({
  title,
  content,
  type,
  file,
  folderId
}) => {

  if (!session?.userId) return;

  const createdItem =
      await api.createVaultItem({
  userId: Number(session.userId),
  title,
  content,
  type,
  folderId,
});

  if (file) {
    await api.uploadVaultItemFile(
      createdItem.id,
      file
    );
  }

  await loadItems();
  await refreshFolders();
  sendVaultRefresh();
},

      remove: async (id) => {
        await api.deleteVaultItem(id);

        setItems((prev) =>
          prev.filter((item) => item.id !== id)
        );
        await refreshFolders();
        sendVaultRefresh();
      },
      update: async (
  id,
  title,
  content
) => {

  await api.updateVaultItem(
    id,
    {
      title,
      content,
    }
  );

  await loadItems();
  await refreshFolders();
  sendVaultRefresh();
},
moveItem: async (
  itemId,
  folderId
)=>{
  await api.moveItem(
    itemId,
    folderId
  );

  await loadItems();
await refreshFolders();
sendVaultRefresh();
},

      toggleFavorite: async (id) => {

  await api.toggleFavorite(id);

  await loadItems();
  sendVaultRefresh();
},
    }),
    [items, session]
  );

  return (
    <VaultContext.Provider value={value}>
      {children}
    </VaultContext.Provider>
  );
}
export function FolderProvider({
  children,
}: {
  children: ReactNode;
  
}) {

  const [folders, setFolders] =
    useState<Folder[]>([]);
  const { session } = useAuth();

  async function loadFolders() {

    const data = await api.listFolders();

    setFolders(data);
  }

  useEffect(() => {

  if (!session?.userId) return;

  loadFolders();

}, [session?.userId]);

  const value = {
    folders,

    createFolder: async (
      name: string
    ) => {

      await api.createFolder({
        name
      });

      await loadFolders();
      sendVaultRefresh();
    },
    renameFolder: async (
  id: number,
  name: string
)=>{
  await api.renameFolder(
    id,
    name
  );    


  await loadFolders();
  sendVaultRefresh();
},
refreshFolders: loadFolders,
deleteFolder: async (
  id: number
)=>{
  await api.deleteFolder(id);

  await loadFolders();
  sendVaultRefresh();
},
  };

  return (
    <FolderContext.Provider value={value}>
      {children}
    </FolderContext.Provider>
  );
}
export function useFolders() {

  const ctx =
    useContext(FolderContext);

  if (!ctx) {
    throw new Error(
      "useFolders must be used inside FolderProvider"
    );
  }

  return ctx;
}
export function useVault() {
  const ctx = useContext(VaultContext);

  if (!ctx) {
    throw new Error(
      "useVault must be used within VaultProvider"
    );
  }

  return ctx;
}