import { Sidebar } from "@/components/layout/Sidebar";
import { MobileNav } from "@/components/layout/MobileNav";
import { FAB } from "@/components/layout/FAB";
import { InstallPrompt } from "@/components/pwa/InstallPrompt";
import { NewYearPopup } from "@/components/seasonal/NewYearPopup";
import { VaultGate } from "@/components/plus/VaultGate";
import { DiaryStyle } from "@/components/plus/DiaryStyle";
import { AppLock } from "@/components/app-lock/AppLock";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppLock>
      <VaultGate>
      <DiaryStyle />
      <div className="flex h-full min-h-screen" style={{ background: "var(--bg)" }}>
        <div className="contents print:hidden">
          <Sidebar />
          <MobileNav />
          <FAB />
          <InstallPrompt />
        </div>
        <main className="amp-mask flex-1 md:ml-60 min-h-screen pb-20 md:pb-0 print:ml-0 print:pb-0">
          {children}
        </main>
        <NewYearPopup />
      </div>
      </VaultGate>
    </AppLock>
  );
}
