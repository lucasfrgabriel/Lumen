"use client";
import { useEffect, useState } from "react";
import { getFornecedores, createFornecedor, type Fornecedor } from "@/app/lib/api/logistica";
import { toast } from "sonner";
import { formatError } from "@/app/lib/axios";
import { Button } from "@/app/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogMain, DialogFooter, DialogClose } from "@/app/components/ui/dialog";
import { Building2, Plus, X } from "lucide-react";

export default function FornecedoresPage() {
  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
  const [loading, setLoading] = useState(false);
  const [openCreate, setOpenCreate] = useState(false);
  const [nomeFantasia, setNomeFantasia] = useState("");
  const [razaoSocial, setRazaoSocial] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const data = await getFornecedores();
      setFornecedores(data);
    } catch (e:any) {
      toast.error(formatError(e, "Erro ao carregar fornecedores"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const resetForm = () => { setNomeFantasia(""); setRazaoSocial(""); setCnpj(""); };

  const onlyDigits = (v:string) => v.replace(/\D/g, "");
  const cnpjValidoFormato = (v:string) => /^\d{14}$/.test(onlyDigits(v));

  const handleSubmit = async () => {
    if (!nomeFantasia.trim() || !razaoSocial.trim() || !cnpj.trim()) {
      toast.warning("Preencha todos os campos obrigatórios");
      return;
    }
    if (!cnpjValidoFormato(cnpj)) {
      toast.warning("CNPJ deve conter 14 dígitos válidos");
      return;
    }
    try {
      setSubmitting(true);
      const dto = { nomeFantasia: nomeFantasia.trim(), razaoSocial: razaoSocial.trim(), cnpj: onlyDigits(cnpj) };
      await createFornecedor(dto);
      toast.success("Fornecedor cadastrado");
      setOpenCreate(false);
      resetForm();
      await load();
    } catch (e:any) {
      toast.error(formatError(e, "Erro ao cadastrar fornecedor"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-3">
              <Building2 className="h-8 w-8 text-blue-600" />
              Fornecedores
            </h1>
            <p className="text-sm text-slate-600 mt-1">Gerencie os fornecedores cadastrados no sistema</p>
          </div>
          <Button 
            size="sm" 
            className="bg-blue-600 hover:bg-blue-700 h-9 px-4 flex items-center gap-2 w-fit" 
            onClick={() => setOpenCreate(true)}
          >
            <Plus className="h-4 w-4" />
            <span className="text-sm">Novo Fornecedor</span>
          </Button>
        </div>
        <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <p className="text-sm text-slate-600">Lista dos fornecedores cadastrados</p>
            <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-medium">{fornecedores.length} registro(s)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-6 text-left text-xs font-semibold text-slate-700 uppercase">ID</th>
                  <th className="py-3 px-6 text-left text-xs font-semibold text-slate-700 uppercase">Nome Fantasia</th>
                  <th className="py-3 px-6 text-left text-xs font-semibold text-slate-700 uppercase">Razão Social</th>
                  <th className="py-3 px-6 text-left text-xs font-semibold text-slate-700 uppercase">CNPJ</th>
                  <th className="py-3 px-6 text-left text-xs font-semibold text-slate-700 uppercase">Criado Em</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan={5} className="py-10 text-center text-slate-500">Carregando...</td></tr>
                ) : fornecedores.length === 0 ? (
                  <tr><td colSpan={5} className="py-10 text-center text-slate-500">Nenhum fornecedor cadastrado</td></tr>
                ) : (
                  fornecedores.map(f => (
                    <tr key={f.id} className="hover:bg-slate-50/50">
                      <td className="py-3 px-6 text-sm font-medium text-slate-900">#{f.id}</td>
                      <td className="py-3 px-6 text-sm text-slate-600">{f.nomeFantasia || '-'}</td>
                      <td className="py-3 px-6 text-sm text-slate-600">{f.razaoSocial || '-'}</td>
                      <td className="py-3 px-6 text-sm text-slate-600 font-mono">{f.cnpj || '-'}</td>
                      <td className="py-3 px-6 text-sm text-slate-600">{f.createdAt ? new Date(f.createdAt as any).toLocaleDateString('pt-BR') : '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal cadastro */}
      <Dialog open={openCreate} onOpenChange={(o) => !o && setOpenCreate(false)}>
        <DialogContent className="max-w-md p-0">
          <DialogHeader>
            <DialogTitle>Novo Fornecedor</DialogTitle>
          </DialogHeader>
          <DialogMain className="p-6 space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-700">Nome Fantasia</label>
              <input
                type="text"
                value={nomeFantasia}
                onChange={(e) => setNomeFantasia(e.target.value)}
                className="w-full h-10 text-sm border border-slate-300 rounded-md px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Ex: Materiais Silva"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-700">Razão Social</label>
              <input
                type="text"
                value={razaoSocial}
                onChange={(e) => setRazaoSocial(e.target.value)}
                className="w-full h-10 text-sm border border-slate-300 rounded-md px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Ex: Materiais Silva LTDA"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-700">CNPJ</label>
              <input
                type="text"
                value={cnpj}
                onChange={(e) => setCnpj(e.target.value)}
                className="w-full h-10 text-sm border border-slate-300 rounded-md px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                placeholder="Somente dígitos ou formatado"
              />
              <p className="text-[11px] text-slate-400">Formato aceito: 14 dígitos. Pontuação será removida automaticamente.</p>
            </div>
          </DialogMain>
          <DialogFooter className="px-6 pb-6 flex justify-end gap-2">
            <DialogClose asChild>
              <Button variant="outline" size="sm" disabled={submitting}>Cancelar</Button>
            </DialogClose>
            <Button size="sm" className="bg-blue-600 hover:bg-blue-700" disabled={submitting} onClick={handleSubmit}>
              {submitting ? "Salvando..." : "Salvar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
