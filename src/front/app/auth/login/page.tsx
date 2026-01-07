import { redirect } from "next/navigation";

export default function Login() {
  redirect("/auth/employee/login");
}
