"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/app/components/ui/dialog";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/app/components/ui/select";
import { Switch } from "@/app/components/ui/switch";
import { Separator } from "@/app/components/ui/separator";
import { Badge } from "@/app/components/ui/badge";
import { api } from "@/app/lib/api";
import { toast } from "sonner";
import type { UsuarioDTO, CreateUpdateUsuarioDTO, RoleDTO, EmpresaDTO } from "@/app/types/usuario.types";
import { navConfig } from "@/app/components/aside/nav-config";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Gear } from '@phosphor-icons/react';

// Configuração adicional para o nav-bottom
const navBottomConfig = [
  {
    name: 'Configurações',
    href: '/main/config',
    icon: Gear,
  },
];

interface UserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: UsuarioDTO | null;
  onSave: () => void;
}

export function UserDialog({ open, onOpenChange, user, onSave }: UserDialogProps) {
  const [formData, setFormData] = useState<CreateUpdateUsuarioDTO>({
    nome: "",
    documento: "",
    email: "",
    roleId: 0,
    empresaId: 0,
    senha: "",
    tipoDocumento: "CPF",
    permissions: [],
    ativo: true,
  });
  const [roles, setRoles] = useState<RoleDTO[]>([]);
  const [empresas, setEmpresas] = useState<EmpresaDTO[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingRoles, setIsLoadingRoles] = useState(true);
  const [isLoadingEmpresas, setIsLoadingEmpresas] = useState(true);

  useEffect(() => {
    if (open) {
      loadRoles();
      loadEmpresas();
      if (user) {
        loadUserDetails(user.id);
      } else {
        setFormData({
          nome: "",
          documento: "",
          email: "",
          roleId: 0,
          empresaId: 0,
          senha: "",
          tipoDocumento: "CPF",
          permissions: [],
          ativo: true,
        });
      }
    }
  }, [open, user]);

  const loadRoles = async () => {
    try {
      setIsLoadingRoles(true);
      const data = await api("/api/roles");
      setRoles(data || []);
    } catch (error) {
      toast.error("Erro ao carregar cargos");
    } finally {
      setIsLoadingRoles(false);
    }
  };

  const loadEmpresas = async () => {
    try {
      setIsLoadingEmpresas(true);
      const data = await api("/api/empresas");
      setEmpresas(data || []);
    } catch (error) {
      toast.error("Erro ao carregar empresas");
    } finally {
      setIsLoadingEmpresas(false);
    }
  };

  const loadUserDetails = async (userId: number) => {
    try {
      const userData = await api(`/api/users/${userId}`);
      const empresaIdFinal = userData.empresaId || user?.empresaId || 0;
      const roleIdFinal = userData.roleId || user?.roleId || 0;
      
      setFormData({
        nome: userData.nome,
        documento: userData.documento,
        email: userData.email,
        roleId: roleIdFinal,
        empresaId: empresaIdFinal,
        senha: "",
        tipoDocumento: userData.tipoDocumento,
        permissions: userData.permissions || [],
        ativo: userData.ativo,
      });
    } catch (error) {
      toast.error("Erro ao carregar dados do usuário");
      // Fallback para os dados básicos do user prop
      if (user) {
        setFormData({
          nome: user.nome,
          documento: user.documento,
          email: user.email,
          roleId: user.roleId || 0,
          empresaId: user.empresaId || 0,
          senha: "",
          tipoDocumento: user.tipoDocumento,
          permissions: user.permissions || [],
          ativo: user.ativo,
        });
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.nome || !formData.email || !formData.documento || !formData.roleId || !formData.empresaId) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    if (!user && !formData.senha) {
      toast.error("Senha é obrigatória para novos usuários");
      return;
    }

    try {
      setIsLoading(true);
      const url = user ? `/api/users/${user.id}` : "/api/users";
      const method = user ? "PUT" : "POST";

      await api(url, {
        method,
        body: JSON.stringify(formData),
      });

      toast.success(user ? "Usuário atualizado com sucesso" : "Usuário criado com sucesso");
      onSave();
    } catch (error: any) {
      toast.error(error.message || "Erro ao salvar usuário");
    } finally {
      setIsLoading(false);
    }
  };

  const togglePermission = (href: string) => {
    setFormData((prev) => {
      const permissions = new Set(prev.permissions);
      if (permissions.has(href)) {
        permissions.delete(href);
      } else {
        permissions.add(href);
      }
      return { ...prev, permissions: Array.from(permissions) };
    });
  };

  const toggleAllPermissions = (checked: boolean) => {
    if (checked) {
      const allRoutes = [...navConfig.map((route) => route.href), ...navBottomConfig.map((route) => route.href)];
      setFormData((prev) => ({ ...prev, permissions: allRoutes }));
    } else {
      setFormData((prev) => ({ ...prev, permissions: [] }));
    }
  };

  const totalRoutes = navConfig.length + navBottomConfig.length;
  const allRoutesSelected = formData.permissions.length === totalRoutes;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="pb-4 border-b px-8">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-2xl font-bold flex items-center gap-3">
                {user ? "Editar Usuário" : "Novo Usuário"}
                {user && (
                  <Badge variant={user.ativo ? "default" : "secondary"}>
                    {user.ativo ? "Ativo" : "Inativo"}
                  </Badge>
                )}
              </DialogTitle>
              <DialogDescription className="mt-2 text-base">
                {user
                  ? "Atualize as informações do usuário e suas permissões."
                  : "Preencha os dados para criar um novo usuário no sistema."}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-8">
          <div className="space-y-8 py-6">
            {/* Informações Básicas */}
            <div className="space-y-4">
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-bold">1</span>
                  Informações Básicas
                </h3>
                <p className="text-sm text-muted-foreground pl-9">Dados pessoais e de contato do usuário</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pl-9">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="nome" className="text-sm font-medium">Nome Completo *</Label>
                  <Input
                    id="nome"
                    name="nome"
                    value={formData.nome}
                    onChange={(value) => setFormData({ ...formData, nome: String(value || '') })}
                    placeholder="João da Silva"
                    required
                    className="h-11"
                  />
                  <p className="text-xs text-muted-foreground">Como será exibido em relatórios e listas</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="documento" className="text-sm font-medium">CPF *</Label>
                  <Input
                    id="documento"
                    name="documento"
                    value={formData.documento}
                    onChange={(value) => setFormData({ ...formData, documento: String(value || '') })}
                    placeholder="000.000.000-00"
                    required
                    className="h-11"
                    mask="999.999.999-99"
                  />
                  <p className="text-xs text-muted-foreground">Digite o CPF com ou sem formatação</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium">E-mail *</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={(value) => setFormData({ ...formData, email: String(value || '') })}
                    placeholder="joao@exemplo.com"
                    required
                    className="h-11"
                  />
                  <p className="text-xs text-muted-foreground">Usado para login e notificações</p>
                </div>
              </div>
            </div>

            <Separator />

            {/* Vínculos e Segurança */}
            <div className="space-y-4">
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-bold">2</span>
                  Vínculos e Segurança
                </h3>
                <p className="text-sm text-muted-foreground pl-9">Cargo, empresa e senha de acesso</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pl-9">
                <div className="space-y-2">
                  <Label htmlFor="role" className="text-sm font-medium">Cargo *</Label>
                  <Select
                    value={formData.roleId && formData.roleId > 0 ? formData.roleId.toString() : ""}
                    onValueChange={(value) => {
                      setFormData({ ...formData, roleId: parseInt(value) });
                    }}
                    disabled={isLoadingRoles}
                  >
                    <SelectTrigger id="role" className="h-11">
                      <SelectValue placeholder={isLoadingRoles ? "Carregando cargos..." : "Selecione um cargo"} />
                    </SelectTrigger>
                    <SelectContent>
                      {roles.map((role) => (
                        <SelectItem key={role.id} value={role.id.toString()}>
                          {role.nome}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">Define responsabilidades no sistema</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="empresa" className="text-sm font-medium">Empresa *</Label>
                  <Select
                    value={formData.empresaId && formData.empresaId > 0 ? formData.empresaId.toString() : ""}
                    onValueChange={(value) => {
                      setFormData({ ...formData, empresaId: parseInt(value) });
                    }}
                    disabled={isLoadingEmpresas}
                  >
                    <SelectTrigger id="empresa" className="h-11">
                      <SelectValue placeholder={isLoadingEmpresas ? "Carregando empresas..." : "Selecione uma empresa"} />
                    </SelectTrigger>
                    <SelectContent>
                      {empresas.map((empresa) => (
                        <SelectItem key={empresa.id} value={empresa.id.toString()}>
                          {empresa.razaoSocial}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">Empresa vinculada ao usuário</p>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="senha" className="text-sm font-medium">
                    {user ? "Nova Senha (opcional)" : "Senha *"}
                  </Label>
                  <Input
                    id="senha"
                    name="senha"
                    type="password"
                    value={formData.senha}
                    onChange={(value) => setFormData({ ...formData, senha: String(value || '') })}
                    placeholder="Mínimo 8 caracteres"
                    required={!user}
                    className="h-11"
                  />
                  <p className="text-xs text-muted-foreground">
                    {user ? "Deixe em branco para manter a senha atual" : "Combine letras, números e caracteres especiais"}
                  </p>
                </div>
              </div>
            </div>

            <Separator />

            {/* Permissões */}
            <div className="space-y-4">
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-bold">3</span>
                  Permissões de Acesso
                </h3>
                <p className="text-sm text-muted-foreground pl-9">Defina quais módulos o usuário poderá visualizar</p>
              </div>

              <div className="pl-9">
                <Card className="border-2">
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <CardTitle className="text-base font-semibold">Módulos do Sistema</CardTitle>
                        <CardDescription className="text-sm">
                          {formData.permissions.length} de {totalRoutes} módulos selecionados
                        </CardDescription>
                      </div>
                      <div className="flex items-center gap-3 bg-muted/50 px-3 py-2 rounded-lg">
                        <Label htmlFor="select-all" className="text-sm font-medium cursor-pointer whitespace-nowrap">
                          Selecionar Todos
                        </Label>
                        <Switch
                          id="select-all"
                          checked={allRoutesSelected}
                          onCheckedChange={toggleAllPermissions}
                        />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {navConfig.map((route) => (
                        <div 
                          key={route.href} 
                          className="flex items-center space-x-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                        >
                          <Switch
                            id={route.href}
                            checked={formData.permissions.includes(route.href)}
                            onCheckedChange={() => togglePermission(route.href)}
                          />
                          <Label
                            htmlFor={route.href}
                            className="text-sm font-medium leading-none cursor-pointer flex-1"
                          >
                            {route.name}
                          </Label>
                        </div>
                      ))}
                      {navBottomConfig.map((route) => (
                        <div 
                          key={route.href} 
                          className="flex items-center space-x-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                        >
                          <Switch
                            id={route.href}
                            checked={formData.permissions.includes(route.href)}
                            onCheckedChange={() => togglePermission(route.href)}
                          />
                          <Label
                            htmlFor={route.href}
                            className="text-sm font-medium leading-none cursor-pointer flex-1"
                          >
                            {route.name}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            <Separator />

            {/* Status */}
            <div className="space-y-4">
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-bold">4</span>
                  Status do Usuário
                </h3>
                <p className="text-sm text-muted-foreground pl-9">Determine se o usuário pode acessar o sistema</p>
              </div>

              <div className="pl-9">
                <div className="flex items-center justify-between p-4 rounded-lg border bg-card">
                  <div className="space-y-1">
                    <Label htmlFor="ativo" className="text-sm font-medium cursor-pointer">Usuário Ativo</Label>
                    <p className="text-xs text-muted-foreground">
                      {formData.ativo 
                        ? "Usuário poderá fazer login e acessar o sistema" 
                        : "Usuário não poderá acessar o sistema"}
                    </p>
                  </div>
                  <Switch
                    id="ativo"
                    checked={formData.ativo}
                    onCheckedChange={(checked) => setFormData({ ...formData, ativo: checked })}
                  />
                </div>
              </div>
            </div>
          </div>
        </form>

        <DialogFooter className="pt-6 border-t mt-auto px-8">
          <div className="flex w-full items-center justify-between gap-4">
            <span className="text-xs text-muted-foreground">
              * Campos obrigatórios
            </span>
            <div className="flex items-center gap-3">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => onOpenChange(false)}
                className="min-w-[100px]"
              >
                Cancelar
              </Button>
              <Button 
                type="submit" 
                disabled={isLoading}
                onClick={handleSubmit}
                className="min-w-[100px]"
              >
                {isLoading ? "Salvando..." : user ? "Atualizar" : "Criar Usuário"}
              </Button>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
