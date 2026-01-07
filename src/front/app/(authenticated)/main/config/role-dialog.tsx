"use client";

import { useState, useEffect } from "react";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import { Shield, Info, CheckCircle, XCircle } from "@phosphor-icons/react";
import { api } from "@/app/lib/api";
import { toast } from "sonner";

interface Role {
  id: number;
  nome: string;
  descricao: string;
  isSystem: boolean;
}

interface RoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  role: Role | null;
  onSave: () => void;
}

export function RoleDialog({ open, onOpenChange, role, onSave }: RoleDialogProps) {
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (role) {
      setNome(role.nome);
      setDescricao(role.descricao || "");
    } else {
      setNome("");
      setDescricao("");
    }
  }, [role, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!nome.trim()) {
      toast.error("O nome do cargo é obrigatório");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        nome: nome.trim(),
        descricao: descricao.trim() || null,
      };

      if (role) {
        await api(`/api/roles/${role.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast.success("Cargo atualizado com sucesso");
      } else {
        await api("/api/roles", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success("Cargo criado com sucesso");
      }

      onSave();
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.message || "Erro ao salvar cargo");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto p-8">
        <DialogHeader className="space-y-4 pb-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-lg">
              <Shield size={32} className="text-primary" weight="duotone" />
            </div>
            <div className="flex-1">
              <DialogTitle className="text-2xl">
                {role ? "Editar Cargo" : "Criar Novo Cargo"}
              </DialogTitle>
              <DialogDescription className="text-base mt-1.5">
                {role
                  ? "Atualize as informações do cargo abaixo."
                  : "Preencha os dados para adicionar um novo cargo."}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 py-2">
          <div className="space-y-6">
            {/* Campo Nome */}
            <div className="space-y-3">
              <Label htmlFor="nome" className="text-base font-medium flex items-center gap-2">
                Nome do Cargo
                <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <Input
                  id="nome"
                  name="nome"
                  placeholder="Ex: Gerente de Projetos, Coordenador, Engenheiro"
                  value={nome}
                  onChange={(value: any) => {
                    const stringValue = typeof value === 'string' ? value : (value?.target?.value || '');
                    setNome(stringValue);
                  }}
                  disabled={isSubmitting}
                  required
                  className="h-12"
                />
                {nome && nome.trim() && (
                  <CheckCircle 
                    size={20} 
                    weight="fill" 
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500" 
                  />
                )}
              </div>
              <p className="text-sm text-muted-foreground flex items-start gap-2">
                <Info size={16} className="shrink-0 mt-0.5" />
                <span>Use um nome claro e específico que represente bem a função no sistema.</span>
              </p>
            </div>

            {/* Campo Descrição */}
            <div className="space-y-3">
              <Label htmlFor="descricao" className="text-base font-medium flex items-center gap-2">
                Descrição
                <span className="text-sm font-normal text-muted-foreground">(Opcional)</span>
              </Label>
              <textarea
                id="descricao"
                name="descricao"
                placeholder="Descreva as responsabilidades, atribuições e competências deste cargo..."
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                disabled={isSubmitting}
                rows={4}
                className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-4 py-3 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 resize-none"
              />
              <p className="text-sm text-muted-foreground">
                {descricao.length} caracteres
              </p>
            </div>
          </div>

          <DialogFooter className="gap-3 pt-6 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
              className="h-11 px-8"
            >
              Cancelar
            </Button>
            <Button 
              type="submit" 
              disabled={isSubmitting || !nome.trim()}
              className="h-11 px-8 gap-2 min-w-[160px]"
            >
              {isSubmitting ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
                  <span>Salvando...</span>
                </>
              ) : (
                <>
                  <CheckCircle size={20} weight="bold" />
                  <span>{role ? "Salvar Alterações" : "Criar Cargo"}</span>
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
