"use client";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as y from "yup";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { formatError } from "@/app/lib/axios";
import { useForgotPassword } from "@/app/lib/api/generated/authentication/authentication";

const forgotPasswordSchema = y.object({
  email: y
    .string()
    .email("Insira um e-mail válido.")
    .required("E-mail obrigatório"),
});

type ForgotPasswordFormProps = y.InferType<typeof forgotPasswordSchema>;

export function ForgotPasswordForm() {
  const router = useRouter();
  const methods = useForm<ForgotPasswordFormProps>({
    resolver: yupResolver(forgotPasswordSchema),
  });

  const { mutate, isPending } = useForgotPassword({
    mutation: {
      onSuccess: (_, variables) => {
        toast.success("E-mail enviado com sucesso");
        router.push(`/auth/employee/verify?email=${variables.data.email}`);
      },
      onError: (error: any) => {
        toast.error(formatError(error, "Não foi possível enviar o e-mail"));
      },
    },
  });
  return (
    <>
      <form
        onSubmit={methods.handleSubmit((data) =>
          mutate({ data: { email: data.email } })
        )}
        className="space-y-6"
      >
        <Input
          name="email"
          methods={methods}
          required
          label="E-mail"
          type="email"
          placeholder="m.zuck@meta.com"
          disabled={isPending}
        />
        <Button isLoading={isPending}>Recuperar senha</Button>
      </form>
    </>
  );
}
