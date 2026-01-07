"use client";
import { useAuth } from "@/app/context/authContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Home() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.push("/main/dashboard");
    } else {
      router.push("/auth/employee/login");
    }
  }, [user, router]);

  return null; // ou um loading spinner
}