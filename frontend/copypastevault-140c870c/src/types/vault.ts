import type { VaultItemType } from "@/config/apiConfig";

export interface UserSession {
  userId: number;
  name: string;
  email: string;
  token: string;
}

export interface VaultItem {
  id: number;
  userId: number;
  title: string;
  content: string;
  type: VaultItemType;
  createdAt: number;
  favorite: boolean;

  fileName?: string;
  fileUrl?: string;

  folderId?: number;
  folderName?: string;
}
