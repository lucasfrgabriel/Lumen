"use client";

import { useAuth } from "@/app/context/authContext";
import { SignOut } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { cn } from "@/app/lib/utils";

export function LogoutButton() {
  const { setUser, setToken } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    setUser(undefined);
    setToken("");
    router.push("/auth/login");
  };

  return (
    <button
      onClick={handleLogout}
      className={cn(
        "flex items-center hover:bg-neutral-100 transition-colors duration-500 rounded-md gap-2 px-2 py-2.5 bg-transparent text-[#495057] w-full"
      )}
    >
      <SignOut className="size-4" />
      <p className="leading-normal text-[15px] font-medium">Sair</p>
    </button>
  );
}
