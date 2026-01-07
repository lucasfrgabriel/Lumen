"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { toast } from "sonner";
import { formatError } from "@/app/lib/axios";
import { useRouter } from "next/navigation";
import { StepCompany } from "./step-company";
import { StepUser } from "./step-user";
import type { Step1Form, Step2Form } from "./schemas";
import { step1Schema, step2Schema } from "./schemas";
import { useRegister } from "@/app/lib/api/generated/authentication/authentication";
import { useCreateEmpresa } from "@/app/lib/api/generated/empresas/empresas";
import type { EmpresaResponse } from "@/app/lib/api/model";

export function RegisterForm() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [companyCreated, setCompanyCreated] = useState<EmpresaResponse | null>(null);

  const methodsStep1 = useForm<Step1Form>({
    resolver: yupResolver(step1Schema),
    defaultValues: { razaoSocial: "", cnpj: "" },
    mode: "onChange",
  });

  const methodsStep2 = useForm<Step2Form>({
    resolver: yupResolver(step2Schema),
    defaultValues: { name: "", email: "", cpf: "", password: "" },
    mode: "onChange",
  });

  const { mutate: createCompany, isPending: creatingCompany } = useCreateEmpresa({
    mutation: {
      onSuccess: (company) => {
        setCompanyCreated(company);
        setStep(2);
        toast.success("Empresa cadastrada! Continue com seus dados");
      },
      onError: (error: any) => toast.error(formatError(error, "Falha ao cadastrar empresa")),
    },
  });

  const { mutate: registerUser, isPending: registering } = useRegister({
    mutation: {
      onSuccess: () => {
        toast.success("Conta criada! Verifique seu e-mail para confirmar.");
        router.push(`/auth/employee/verify?email=${methodsStep2.getValues("email")}`);
      },
      onError: (error: any) => toast.error(formatError(error, "Falha ao criar conta")),
    },
  });

  const goBack = () => setStep(1);

  return (
    <div className="w-full">
      {step === 1 && (
        <StepCompany
          methods={methodsStep1}
          isLoading={creatingCompany}
          onSubmit={(data: Step1Form) => createCompany({ data: { cnpj: data.cnpj, razaoSocial: data.razaoSocial } })}
        />
      )}

      {step === 2 && (
        <StepUser
          methods={methodsStep2}
          isLoading={registering}
          onBack={goBack}
          onSubmit={(data: Step2Form) => {
            if (!companyCreated?.id) {
              toast.error("Empresa não encontrada. Volte e tente novamente.");
              setStep(1);
              return;
            }
            registerUser({ 
              data: {
                nome: data.name,
                email: data.email,
                senha: data.password,
                cargo: "Administrador",
                tipoDocumento: "CPF",
                documento: data.cpf,
                companyId: Number(companyCreated.id),
              }
            });
          }}
        />
      )}
    </div>
  );
}
