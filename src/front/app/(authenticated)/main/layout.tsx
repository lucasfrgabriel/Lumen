"use client";

import { Aside } from "@/app/components/aside";
import { Header } from "@/app/components/header";
import { SidebarProvider, useSidebarContext } from "@/app/context/useSidebarContext";
import { useAuth } from "@/app/context/authContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

function LayoutContent({ children }: { children: React.ReactNode }) {
  const { sidebarOpen, setSidebarOpen } = useSidebarContext();
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth/employee/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="h-dvh w-dvw flex items-center justify-center bg-white">
        <p>Carregando...</p> 
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="h-dvh overflow-hidden w-dvw flex relative">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm transition-opacity duration-300 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <Aside />
      <div className="flex-1 h-dvh flex flex-col z-0">
        <Header />
        <main className="bg-white max-h-[calc(100dvh_-_69px)] h-full overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <LayoutContent>{children}</LayoutContent>
    </SidebarProvider>
  );
}