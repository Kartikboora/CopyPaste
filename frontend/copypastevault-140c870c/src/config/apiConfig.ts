/**
 * Centralized API configuration for CopyPasteVault.
 *
 * NOTE: This file is the single source of truth for backend endpoints,
 * payload signatures, and response shapes. The UI does NOT make live
 * network calls yet — all components use local state / mock handlers.
 * When backend integration is toggled on, wire fetch/axios calls here
 * (e.g. inside the exported `api` helpers) without touching components.
 */

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "";

export const API_ENDPOINTS = {
  registerUser: "/api/users/register",
  login: "/api/auth/login",
  requestOtp: "/api/auth/login/request-otp",
verifyOtp: "/api/auth/login/verify-otp",
  listVaultItems: (userId: number) => `/api/vault/users/${userId}/items`,
  createVaultItem: "/api/vault/items",
  deleteVaultItem: (id: number) => `/api/vault/items/${id}`,
  getVaultItem: (id: number) => `/api/vault/items/${id}`,
  uploadVaultItemFile: (id: number) => `/api/vault/items/${id}/files`,
  toggleFavorite: (id:number) => `/api/vault/items/${id}/favorite`,
  updateVaultItem:(id:number)=> `/api/vault/items/${id}`,
  listFolders: "/api/folders",
createFolder: "/api/folders",
  getDevices: "/api/auth/devices",
  
  listFolderItems: (folderId:number) => `/api/vault/folders/${folderId}/items`,
  renameFolder: (id:number) =>`/api/folders/${id}`,
  deleteFolder: (id:number) =>`/api/folders/${id}`,
  moveItem: (id:number) =>`/api/vault/items/${id}/folder`,
  
} as const;

// ---------- Payload & response signatures ----------

export type VaultItemType = "TEXT" | "LINK" | "CODE" | "FILE" | "IMAGE";

export interface RegisterUserPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  userId: number;
}
export interface OtpPayload {
  email: string;
  otp?: string;
}

// ---------- Server domain models (match backend spec) ----------

export interface User {
  id: number;
  name: string;
  email: string;
  password?: string;
  createdAt: string;
  devices?: any[];
  vaultItems?: VaultItemDTO[];
}

export interface VaultFile {
  id: number;
  fileUrl: string;
  fileSize: number;
  vaultItem?: VaultItemDTO;
}
export interface ClipboardItem {

  content: string;

  deviceName: string;

  timestamp: string;

}


export interface VaultItemFull {
  id: number;
  title: string;
  content: string;
  type: VaultItemType;
  createdAt: string;
  user: User;
  vaultFiles?: VaultFile[];
}

export interface CreateVaultItemPayload {
  userId:number;
  title:string;
  content:string;
  type:VaultItemType;
  folderId?:number;
}

export interface VaultItemDTO {
  id: number;
  userId: number;
  title: string;
  content: string;
  type: VaultItemType;
  createdAt: string;
  favorite?: boolean;
  fileName?: string;
  fileUrl?: string;
  folderId?: number;
  folderName?: string;
}

export interface UploadVaultFileSpec {
  contentType: "multipart/form-data";
  field: "file";
}
export interface DevicePayload {
  deviceName: string;
}
export interface UpdateVaultItemPayload {
  title:string;
  content:string;
}

export interface Device {
  id: number;
  deviceName: string;
  lastActive: string;
  deviceType: string;
  browser: string;
}

export interface FolderDTO {
  id: number;
  name: string;
  itemCount: number;
}

export interface CreateFolderPayload {
  name: string;
}

// ---------- Endpoint registry (introspectable spec) ----------

export const API_SPEC = {
  registerUser: {
    method: "POST" as const,
    url: API_ENDPOINTS.registerUser,
    payload: {} as RegisterUserPayload,
  },
  login: {
    method: "POST" as const,
    url: API_ENDPOINTS.login,
    payload: {} as LoginPayload,
    response: {} as LoginResponse,
  },
  
  listVaultItems: {
  method: "GET" as const,
  url: API_ENDPOINTS.listVaultItems(0),
  response: [] as VaultItemDTO[],
},

getVaultItem: {
  method: "GET" as const,
  url: API_ENDPOINTS.getVaultItem(0),
  response: {} as VaultItemFull,
},

deleteVaultItem: {
  method: "DELETE" as const,
  url: API_ENDPOINTS.deleteVaultItem(0),
},

uploadVaultItemFile: {
  method: "POST" as const,
  url: API_ENDPOINTS.uploadVaultItemFile(0),
  contentType: "multipart/form-data" as const,
  field: "file",
},
  
  createVaultItem: {
    method: "POST" as const,
    url: API_ENDPOINTS.createVaultItem,
    payload: {} as CreateVaultItemPayload,
    response: {} as VaultItemDTO,
  },
} as const;



// ---------- Real API helpers (fetch wrappers) ----------

const buildUrl = (path: string) => `${API_BASE_URL}${path}`;

function getStoredToken(): string | null {
  try {
    if (typeof window === "undefined") return null;

    const raw = localStorage.getItem("cpv.session");

    if (!raw) return null;

    const session = JSON.parse(raw);

    return session?.token ?? null;
  } catch {
    return null;
  }
}

function authHeaders(): Record<string, string> {
  const token = getStoredToken();

  return token
    ? {
        Authorization: `Bearer ${token}`,
      }
    : {};
}

export const api = {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    const res = await fetch(buildUrl(API_ENDPOINTS.login), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

   if (!res.ok) {

  let message = "Login failed";

  try {

    const errorData = await res.json();

    message =
      errorData.message ??
      errorData.error ??
      message;

  } catch {}

  switch (res.status) {

    case 400:
      message = "Please check your input.";
      break;

    case 401:
    case 403:
      message = "Invalid email or password.";
      break;

    case 404:
      message = "Account not found.";
      break;

    case 409:
      message = "An account with this email already exists.";
      break;

    case 500:
      message = "Server error. Please try again later.";
      break;
  }

  throw new Error(message);
}

    return await res.json();
  },
  async requestOtp(payload: OtpPayload): Promise<void> {
  const res = await fetch(buildUrl(API_ENDPOINTS.requestOtp), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    let message = "Failed to send OTP";

    try {
      const error = await res.json();
      message = error.message ?? error.error ?? message;
    } catch {}

    throw new Error(message);
  }
},async verifyOtp(payload: OtpPayload): Promise<LoginResponse> {
  const res = await fetch(buildUrl(API_ENDPOINTS.verifyOtp), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    let message = "OTP verification failed";

    try {
      const error = await res.json();
      message = error.message ?? error.error ?? message;
    } catch {}

    throw new Error(message);
  }

  return await res.json();
},

  async registerUser(payload: RegisterUserPayload): Promise<User> {
    const res = await fetch(buildUrl(API_ENDPOINTS.registerUser), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error(`Register failed: ${res.status}`);
    }

    return await res.json();
  },
  async toggleFavorite(id:number): Promise<void> {

  const res = await fetch(
    buildUrl(
      API_ENDPOINTS.toggleFavorite(id)
    ),
    {
      method:"PATCH",
      headers:{
        ...authHeaders()
      }
    }
  );

  if(!res.ok){
    throw new Error(
      "Favorite update failed"
    );
  }
},
async updateVaultItem(
  id:number,
  payload:UpdateVaultItemPayload
){
  const res = await fetch(
    buildUrl(
      API_ENDPOINTS.updateVaultItem(id)
    ),
    {
      method:"PUT",
      headers:{
        "Content-Type":
          "application/json",
        ...authHeaders()
      },
      body:JSON.stringify(payload)
    }
  );

  return await res.json();
},
  async registerDevice(payload: DevicePayload): Promise<void> {
  const res = await fetch(
    buildUrl("/api/auth/device"),
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders(),
      },
      body: JSON.stringify(payload),
    }
  );

  if (!res.ok) {
    throw new Error("Device registration failed");
  }
},

  async createVaultItem(
    payload: CreateVaultItemPayload
  ): Promise<VaultItemDTO> {
    const res = await fetch(buildUrl(API_ENDPOINTS.createVaultItem), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders(),
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error(`Create vault item failed: ${res.status}`);
    }

    return await res.json();
  },

  async getVaultItem(id: number): Promise<VaultItemFull> {
    const res = await fetch(buildUrl(API_ENDPOINTS.getVaultItem(id)), {
      method: "GET",
      headers: {
        ...authHeaders(),
      },
    });

    if (!res.ok) {
      throw new Error(`Get vault item failed: ${res.status}`);
    }

    return await res.json();
  },

  async listVaultItems(userId: number): Promise<VaultItemDTO[]> {
    const res = await fetch(
      buildUrl(API_ENDPOINTS.listVaultItems(userId)),
      {
        method: "GET",
        headers: {
          ...authHeaders(),
        },
      }
    );

    if (!res.ok) {
      throw new Error(`List vault items failed: ${res.status}`);
    }

    return await res.json();
  },

  async deleteVaultItem(id: number ): Promise<void> {
    const res = await fetch(buildUrl(API_ENDPOINTS.deleteVaultItem(id)), {
      method: "DELETE",
      headers: {
        ...authHeaders(),
      },
    });

    if (!res.ok) {
      throw new Error(`Delete vault item failed: ${res.status}`);
    }
  },

  async uploadVaultItemFile(
    id: number,
    file: File
  ): Promise<VaultFile> {
    const formData = new FormData();

    formData.append("file", file);

    const res = await fetch(
      buildUrl(API_ENDPOINTS.uploadVaultItemFile(id)),
      {
        method: "POST",
        headers: {
          ...authHeaders(),
        },
        body: formData,
      }
    );

    if (!res.ok) {
      throw new Error(`Upload file failed: ${res.status}`);
    }

    return await res.json();
  },
  async getDevices(): Promise<Device[]> {

  const res = await fetch(
    buildUrl(API_ENDPOINTS.getDevices),
    {
      method: "GET",
      headers: {
        ...authHeaders(),
      },
    }
  );

  if (!res.ok) {
    throw new Error(
      `Get devices failed: ${res.status}`
    );
  }

  return await res.json();
},
async listFolders(): Promise<FolderDTO[]> {

  const res = await fetch(
    buildUrl(API_ENDPOINTS.listFolders),
    {
      headers: {
        ...authHeaders()
      }
    }
  );

  if (!res.ok) {
    throw new Error("Failed loading folders");
  }

  return await res.json();
},

async createFolder(
  payload: CreateFolderPayload
): Promise<FolderDTO> {

  const res = await fetch(
    buildUrl(API_ENDPOINTS.createFolder),
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders()
      },
      body: JSON.stringify(payload)
    }
  );

  if (!res.ok) {
    throw new Error("Folder creation failed");
  }

  return await res.json();
},
async listFolderItems(
  folderId:number
): Promise<VaultItemDTO[]> {

  const res = await fetch(
    buildUrl(
      API_ENDPOINTS.listFolderItems(
        folderId
      )
    ),
    {
      headers:{
        ...authHeaders()
      }
    }
  );

  return await res.json();
},
async renameFolder(
  id:number,
  name:string
){
  const res = await fetch(
    buildUrl(
      API_ENDPOINTS.renameFolder(id)
    ),
    {
      method:"PUT",
      headers:{
        "Content-Type":"application/json",
        ...authHeaders()
      },
      body:JSON.stringify({
        name
      })
    }
  );

  if(!res.ok){
    throw new Error(
      "Rename folder failed"
    );
  }
},

async deleteFolder(
  id:number
){
  const res = await fetch(
    buildUrl(
      API_ENDPOINTS.deleteFolder(id)
    ),
    {
      method:"DELETE",
      headers:{
        ...authHeaders()
      }
    }
  );

  if(!res.ok){
    throw new Error(
      "Delete folder failed"
    );
  }
},

async moveItem(
  itemId:number,
  folderId:number
){
  const res = await fetch(
    buildUrl(
      API_ENDPOINTS.moveItem(itemId)
    ),
    {
      method:"PATCH",
      headers:{
        "Content-Type":"application/json",
        ...authHeaders()
      },
      body:JSON.stringify({
        folderId
      })
    }
  );

  if(!res.ok){
    throw new Error(
      "Move item failed"
    );
  }
},
};