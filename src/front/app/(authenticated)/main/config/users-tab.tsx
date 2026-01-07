"use client";

import { useState, useEffect } from "react";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Badge } from "@/app/components/ui/badge";
import { Avatar, AvatarFallback } from "@/app/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/app/components/ui/tooltip";
import { Separator } from "@/app/components/ui/separator";
import { Plus, Pencil, Trash, MagnifyingGlass, User, Power } from "@phosphor-icons/react";
import { UserDialog } from "./user-dialog";
import { api } from "@/app/lib/api";
import { toast } from "sonner";
import type { UsuarioDTO } from "@/app/types/usuario.types";

export function UsersTab() {
  const [users, setUsers] = useState<UsuarioDTO[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UsuarioDTO[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UsuarioDTO | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      setFilteredUsers(
        users.filter((user) =>
          user.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.documento.includes(searchTerm) ||
          (user.roleName || "").toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    } else {
      setFilteredUsers(users);
    }
  }, [searchTerm, users]);

  const loadUsers = async () => {
    try {
      setIsLoading(true);
      const data = await api("/api/users");
      setUsers(data || []);
    } catch (error) {
      toast.error("Erro ao carregar usuários");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreate = () => {
    setSelectedUser(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (user: UsuarioDTO) => {
    setSelectedUser(user);
    setIsDialogOpen(true);
  };

  const handleDelete = async (user: UsuarioDTO) => {
    if (!confirm(`Tem certeza que deseja excluir o usuário "${user.nome}"?`)) {
      return;
    }

    try {
      await api(`/api/users/${user.id}`, { method: "DELETE" });
      toast.success("Usuário excluído com sucesso");
      loadUsers();
    } catch (error: any) {
      toast.error(error.message || "Erro ao excluir usuário");
    }
  };

  const handleToggleAtivo = async (user: UsuarioDTO) => {
    try {
      await api(`/api/users/${user.id}/toggle-ativo`, { method: "PATCH" });
      toast.success(user.ativo ? "Usuário desativado com sucesso" : "Usuário ativado com sucesso");
      loadUsers();
    } catch (error: any) {
      toast.error(error.message || "Erro ao atualizar status do usuário");
    }
  };

  const handleSave = () => {
    setIsDialogOpen(false);
    loadUsers();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <p className="text-sm text-muted-foreground">Carregando usuários...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-0">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Usuários</CardTitle>
              <CardDescription>Gerencie acessos e perfis do sistema</CardDescription>
            </div>
            <Button onClick={handleCreate} className="w-auto shrink-0 whitespace-nowrap">
              <Plus className="mr-2 h-4 w-4" />
              Novo Usuário
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="relative w-full md:max-w-md">
            <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              name="search"
              placeholder="Buscar por nome, email, CPF ou cargo..."
              value={searchTerm}
              onChange={(value: any) => setSearchTerm(String(value || ""))}
              className="pl-9"
            />
          </div>
        </CardContent>
      </Card>

      {filteredUsers.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Avatar className="h-14 w-14 mb-4">
              <AvatarFallback>
                <User className="h-6 w-6" />
              </AvatarFallback>
            </Avatar>
            <h3 className="text-xl font-semibold mb-1">
              {searchTerm ? "Nenhum usuário encontrado" : "Nenhum usuário cadastrado"}
            </h3>
            <p className="text-sm text-muted-foreground mb-6">
              {searchTerm
                ? "Refine os termos de busca para encontrar usuários."
                : "Crie seu primeiro usuário para começar a configurar acessos."}
            </p>
            {!searchTerm && (
              <Button onClick={handleCreate}>
                <Plus className="mr-2 h-4 w-4" />
                Criar Primeiro Usuário
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <ul className="divide-y">
              {filteredUsers.map((user) => (
                <li
                  key={user.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-muted/40 transition-colors"
                  style={{ borderLeftWidth: 3, borderLeftColor: user.ativo ? 'hsl(var(--primary))' : 'hsl(var(--muted))' }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>{user.nome?.charAt(0) || "U"}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium truncate max-w-[16rem]" title={user.nome}>{user.nome}</span>
                        <Badge variant={user.ativo ? "default" : "secondary"}>
                          {user.ativo ? "Ativo" : "Inativo"}
                        </Badge>
                        {user.roleName && (
                          <Badge className="bg-primary/10 text-primary border-primary/20" variant="outline">
                            {user.roleName}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center text-xs text-muted-foreground gap-2 min-w-0">
                        <span className="truncate max-w-[14rem]" title={user.email}>{user.email}</span>
                        {/* CPF removido da visualização conforme solicitação */}
                      </div>
                    </div>
                  </div>
                  <TooltipProvider>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handleToggleAtivo(user)}
                          >
                            <Power className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          {user.ativo ? "Desativar" : "Ativar"}
                        </TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handleEdit(user)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Editar</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handleDelete(user)}
                          >
                            <Trash className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Excluir</TooltipContent>
                      </Tooltip>
                    </div>
                  </TooltipProvider>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <UserDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        user={selectedUser}
        onSave={handleSave}
      />
    </div>
  );
}