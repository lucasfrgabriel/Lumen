"use client";

import { useState, useEffect } from "react";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Badge } from "@/app/components/ui/badge";
import { Plus, Pencil, Trash, MagnifyingGlass, Shield, UsersFour, Package, FileSearchIcon } from "@phosphor-icons/react";
import { RoleDialog } from "./role-dialog";
import { api } from "@/app/lib/api";
import { toast } from "sonner";

interface Role {
  id: number;
  nome: string;
  descricao: string;
  isSystem: boolean;
}

export function RolesTab() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [filteredRoles, setFilteredRoles] = useState<Role[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadRoles();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      setFilteredRoles(
        roles.filter((role) =>
          role.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (role.descricao || "").toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    } else {
      setFilteredRoles(roles);
    }
  }, [searchTerm, roles]);

  const loadRoles = async () => {
    try {
      setIsLoading(true);
      const data = await api("/api/roles");
      setRoles(data || []);
    } catch (error) {
      toast.error("Erro ao carregar cargos");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreate = () => {
    setSelectedRole(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (role: Role) => {
    if (role.isSystem) {
      toast.error("Cargos de sistema não podem ser editados");
      return;
    }
    setSelectedRole(role);
    setIsDialogOpen(true);
  };

  const handleDelete = async (role: Role) => {
    if (role.isSystem) {
      toast.error("Cargos de sistema não podem ser excluídos");
      return;
    }

    if (!confirm(`Tem certeza que deseja excluir o cargo "${role.nome}"?`)) {
      return;
    }

    try {
      await api(`/api/roles/${role.id}`, { method: "DELETE" });
      toast.success("Cargo excluído com sucesso");
      loadRoles();
    } catch (error: any) {
      toast.error(error.message || "Erro ao excluir cargo");
    }
  };

  const handleSave = () => {
    setIsDialogOpen(false);
    loadRoles();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="text-sm text-muted-foreground">Carregando cargos...</p>
        </div>
      </div>
    );
  }

  const systemRolesCount = roles.filter(r => r.isSystem).length;
  const customRolesCount = roles.filter(r => !r.isSystem).length;

  return (
    <div className="space-y-6">
      {/* Header com estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <UsersFour size={24} className="text-primary" weight="duotone" />
              </div>
              <div>
                <p className="text-2xl font-bold">{roles.length}</p>
                <p className="text-sm text-muted-foreground">Total de Cargos</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Card principal */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-2xl">Gerenciar Cargos</CardTitle>
              <CardDescription className="mt-2">
                Crie e gerencie os cargos do sistema. Cargos de sistema são protegidos e não podem ser editados ou excluídos.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Barra de busca e ações */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex-1 relative">
              <MagnifyingGlass className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={20} />
              <Input
                name="search"
                placeholder="Buscar por nome ou descrição..."
                value={searchTerm}
                onChange={(value) => setSearchTerm(value as any)}
                className="pl-10 h-11"
              />
            </div>
            <Button onClick={handleCreate} className="h-11 gap-2 sm:w-auto w-full">
              <Plus size={20} weight="bold" />
              Novo Cargo
            </Button>
          </div>

          {/* Lista de cargos */}
          <div className="space-y-3">
            {filteredRoles.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 px-4">
                <div className="p-4 bg-muted/50 rounded-full mb-4">
                  <UsersFour size={48} className="text-muted-foreground" weight="duotone" />
                </div>
                <h3 className="text-lg font-semibold mb-2">
                  {searchTerm ? "Nenhum cargo encontrado" : "Nenhum cargo cadastrado"}
                </h3>
                <p className="text-sm text-muted-foreground text-center max-w-md mb-6">
                  {searchTerm 
                    ? "Tente ajustar sua busca ou limpar os filtros para ver todos os cargos."
                    : "Comece criando seu primeiro cargo para organizar as permissões e acessos do sistema."
                  }
                </p>
                {!searchTerm && (
                  <Button onClick={handleCreate} size="lg" className="gap-2">
                    <Plus size={20} weight="bold" />
                    Criar Primeiro Cargo
                  </Button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {filteredRoles.map((role) => (
                  <Card 
                    key={role.id} 
                    className="transition-all hover:shadow-md hover:border-primary/50"
                  >
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          <div className={`p-2.5 rounded-lg ${
                            role.isSystem 
                              ? "bg-purple-100 dark:bg-purple-900/30" 
                              : "bg-primary/10"
                          }`}>
                            <Shield 
                              size={22} 
                              className={
                                role.isSystem 
                                  ? "text-purple-600 dark:text-purple-400" 
                                  : "text-primary"
                              } 
                              weight={role.isSystem ? "fill" : "duotone"} 
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <h3 className="font-semibold text-base truncate">
                                {role.nome}
                              </h3>
                              {role.isSystem && (
                                <Badge variant="system" className="shrink-0">
                                  Sistema
                                </Badge>
                              )}
                            </div>
                            {role.descricao ? (
                              <p className="text-sm text-muted-foreground line-clamp-2">
                                {role.descricao}
                              </p>
                            ) : (
                              <p className="text-sm text-muted-foreground italic">
                                Sem descrição
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(role)}
                            disabled={role.isSystem}
                            className="h-9 w-9"
                            title={role.isSystem ? "Cargos de sistema não podem ser editados" : "Editar cargo"}
                          >
                            <Pencil size={18} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(role)}
                            disabled={role.isSystem}
                            className="h-9 w-9 hover:bg-destructive/10 hover:text-destructive"
                            title={role.isSystem ? "Cargos de sistema não podem ser excluídos" : "Excluir cargo"}
                          >
                            <Trash size={18} />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <RoleDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        role={selectedRole}
        onSave={handleSave}
      />
    </div>
  );
}
