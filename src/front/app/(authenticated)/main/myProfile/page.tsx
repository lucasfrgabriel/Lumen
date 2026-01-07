"use client";

import { useAuth } from "@/app/context/authContext";
import { PageTitle } from "@/app/components/ui/page-title";
import { Button } from "@/app/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/app/components/ui/card";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Separator } from "@/app/components/ui/separator";
import { User, Briefcase, Building2, Mail, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { Skeleton } from "@/app/components/ui/skeleton";
import { getUserByEmail } from "@/app/lib/api/generated/usuario-controller/usuario-controller";
import { useEffect, useState } from "react";

export default function ProfilePage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState<any>(null);

  const methods = useForm();

  useEffect(() => {
    const fetchUserData = async () => {
      if (user?.email) {
        try {
          setLoading(true);
          const usuario = await getUserByEmail(user.email);
          setProfileData(usuario);
          
          methods.reset({
            nome: usuario.nome || "",
            email: usuario.email || "",
            cargo: usuario.cargo || "", 
            documento: usuario.documento || "",
            empresa: usuario.empresa_razao_social || ""
          });
        } catch (error) {
          console.error("Erro ao buscar usuário:", error);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchUserData();
  }, [user?.email, methods]);

  if (!user || loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center gap-4">
           <Skeleton className="h-14 w-14 rounded-full" />
           <div className="space-y-2">
             <Skeleton className="h-6 w-48" />
             <Skeleton className="h-4 w-32" />
           </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  const getInitials = (name: string) => {
    if(name){
        return name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
    }
    return "A";
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Cabeçalho da Página */}
      <div className="px-8 py-6 bg-white border-b border-gray-200">
        <PageTitle 
          title="Meu Perfil" 
          description="Gerencie suas informações pessoais e de acesso"
          icon={User}
        />
      </div>

      <div className="flex-1 overflow-y-auto p-6 md:p-8">
        <div className="max-w-5xl mx-auto space-y-6">
          
          {/* Card Principal - Cabeçalho do Perfil */}
          <Card className="border-none shadow-sm">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="relative">
                  <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center text-primary text-2xl font-bold border-4 border-white shadow-sm">
                    {getInitials(profileData?.nome || user.nome)}
                  </div>
                  <div className="absolute bottom-0 right-0 bg-green-500 h-5 w-5 rounded-full border-4 border-white" title="Online"></div>
                </div>
                
                <div className="flex-1 text-center md:text-left space-y-1">
                  <h2 className="text-2xl font-bold text-slate-900">{profileData?.nome || user.nome}</h2>
                  <div className="flex flex-wrap justify-center md:justify-start gap-3 text-sm text-slate-500">
                    <span className="flex items-center gap-1">
                      <Briefcase className="w-4 h-4" />
                      {profileData?.cargo || user.cargo}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Coluna da Esquerda - Informações Pessoais */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="border shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <User className="w-5 h-5 text-primary" />
                    Dados Pessoais
                  </CardTitle>
                  <CardDescription>Informações básicas da sua conta</CardDescription>
                </CardHeader>
                <Separator />
                <CardContent className="p-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-slate-600">Nome Completo</Label>
                      <Input 
                        {...methods.register("nome")} 
                        readOnly 
                        className="border-slate-200 text-slate-700 focus-visible:ring-0" 
                        value = {profileData?.nome || ""}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-slate-600">Email</Label>
                      <Input 
                        {...methods.register("email")} 
                        readOnly 
                        className="border-slate-200 text-slate-700 focus-visible:ring-0" 
                        value = {profileData?.email || ""}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-primary" />
                    Dados Profissionais
                  </CardTitle>
                </CardHeader>
                <Separator />
                <CardContent className="p-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-slate-600">Cargo / Função</Label>
                      <Input 
                        {...methods.register("cargo")} 
                        readOnly 
                        className="border-slate-200 text-slate-700 focus-visible:ring-0"
                        value = {profileData?.cargo || ""}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-slate-600">Empresa</Label>
                      <Input 
                        {...methods.register("empresa")} 
                        readOnly 
                        className="border-slate-200 text-slate-700 focus-visible:ring-0" 
                        value = {profileData?.empresa_razao_social || ""}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Coluna da Direita - Segurança e Contato */}
            <div className="space-y-6">
              <Card className="border shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-primary" />
                    Acesso e Segurança
                  </CardTitle>
                </CardHeader>
                <Separator />
                <CardContent className="p-6 space-y-4">
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                    <h4 className="text-sm font-semibold text-blue-800 mb-1">Autenticação Segura</h4>
                    <p className="text-xs text-blue-600 leading-relaxed">
                      Sua conta está protegida. Para maior segurança, não compartilhe informações pessoais.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}