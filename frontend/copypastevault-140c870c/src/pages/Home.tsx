import {
  AuthProvider,
  ClipboardProvider,
  ClipboardSettingsProvider,
  FolderProvider,
  ThemeProvider,
  VaultProvider,
  useAuth,
} from "@/lib/app-state";

import { AuthScreen } from "@/components/AuthScreen";
import { VaultApp } from "@/components/VaultApp";

function Home() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ClipboardSettingsProvider>
          <ClipboardProvider>
            <FolderProvider>
              <VaultProvider>
                <Gate />
              </VaultProvider>
            </FolderProvider>
          </ClipboardProvider>
        </ClipboardSettingsProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

function Gate() {
  const { session } = useAuth();
  return session ? <VaultApp /> : <AuthScreen />;
}

export default Home;