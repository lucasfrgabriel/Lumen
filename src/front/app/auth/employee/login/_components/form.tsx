"use client";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as y from "yup";
import { toast } from "sonner";
import { formatError } from "@/app/lib/axios";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/context/authContext";
import { AuthUserDto } from "@/app/schemas/model";
import { useLogin } from "@/app/lib/api/generated/authentication/authentication";

const loginSchema = y.object({
  email: y
    .string()
    .email("Por favor, insira um e-mail válido")
    .required("Por favor, insira um e-mail"),
  password: y
    .string()
    .min(8, "A senha deve ter pelo menos 8 caracteres")
    .required("Por favor, insira uma senha"),
});

type LoginFormProps = y.InferType<typeof loginSchema>;

export function LoginForm() {
  const router = useRouter();
  const methods = useForm<LoginFormProps>({
    resolver: yupResolver(loginSchema),
  });

  const { setToken, setUser } = useAuth();

  const { mutate, isPending } = useLogin({
    mutation: {
      onSuccess: (response) => {
        if (response.token) {
          setToken(response.token);
        }
        setUser(response.usuario as AuthUserDto);
        router.push("/main/dashboard");
        toast.success("Bem vindo de volta!");
      },
      onError: (error: any) => {
        const msg = formatError(error);
        if (msg.includes("não verificado")) {
          toast.error("Seu e-mail ainda não foi verificado. Por favor, verifique sua caixa de entrada e siga as instruções para ativar sua conta.");
        } else {
          toast.error(msg);
        }
      },
    },
  });
  return (
    <>
      <form
        onSubmit={methods.handleSubmit((data) =>
          mutate({ data: { email: data.email, senha: data.password } })
        )}
        className="space-y-6"
      >
        <Input
          methods={methods}
          name="email"
          type="email"
          placeholder="Digite seu e-mail"
          label="Login"
          required
        />
        <Input
          methods={methods}
          type="password"
          placeholder="********"
          name="password"
          label="Senha"
          required
          customMessageClass="flex items-center justify-end"
          customMessage={
            <Link
              href="/auth/employee/forgot-password"
              className="text-[#343A40] hover:underline text-sm font-medium"
            >
              Esqueci minha senha
            </Link>
          }
        />
        <Button className="h-12" isLoading={isPending}>
          Entrar
        </Button>
      </form>
    </>
  );
}
