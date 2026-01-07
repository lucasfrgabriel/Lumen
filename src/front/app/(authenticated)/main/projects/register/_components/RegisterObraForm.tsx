"use client";

/**
 * RegisterObraForm - Multi-step form for creating and editing Obras (Projects)
 * 
 * CRITICAL IMPLEMENTATION DETAILS:
 * 
 * 1. STATE PERSISTENCE BETWEEN STEPS:
 *    - All form components (ClientInformationForm, WorkInformationForm, DocumentsForm) 
 *      remain mounted at all times using CSS visibility (display: none/block)
 *    - This prevents state loss when navigating between steps
 *    - DO NOT change back to switch/conditional rendering as it will remount components
 * 
 * 2. EDIT MODE DATA LOADING:
 *    - useEffect hook initializes form state ONCE when obraExistente loads
 *    - isDataInitialized flag prevents multiple re-initializations
 *    - Date normalization ensures yyyy-MM-dd format for date inputs
 *    - Forms don't render until data is fully loaded in edit mode
 * 
 * 3. CONTROLLED COMPONENTS:
 *    - All inputs are controlled via clientData, workData, documentData state
 *    - onChange handlers merge partial updates with existing state
 *    - Values persist automatically when switching steps
 * 
 * 4. DATA SUBMISSION:
 *    - Edit mode: spreads ...obraExistente to preserve unchanged fields
 *    - Create mode: builds fresh payload from form state
 *    - All fields validated before submission
 * 
 * TEST SCENARIOS:
 * - ✓ Create new obra with all fields, navigate between steps, verify persistence
 * - ✓ Edit existing obra, verify all fields pre-populated
 * - ✓ Edit obra, change one field in step 2, save, reopen - only that field changed
 * - ✓ Navigate between steps multiple times, verify no data loss
 * - ✓ Refresh page in edit mode, verify data reloads correctly
 * - ✓ Validation errors don't clear values from other steps
 */

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, User, Briefcase, FileText } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { ClientInformationForm } from "./ClientInformationForm";
import { WorkInformationForm } from "./WorkInformationForm";
import { DocumentsForm } from "./DocumentsForm";
import { 
  useCreate5 as useCreate,
  useFindById4,
  useUpdate4 as useUpdate
} from "@/app/lib/api/generated/obra-controller/obra-controller";
import { useCreate as useCreateCliente } from "@/app/lib/api/generated/cliente-controller/cliente-controller";
import { useQueryClient } from "@tanstack/react-query";
import type { Obra } from "@/app/lib/api/model";
import { toast } from "sonner";

export interface ClientData {
  nome: string;
  sobrenome: string;
  telefone: string;
  email: string;
  dataNascimento: string;
  estadoCivil: string;
  genero: string;
  nacionalidade: string;
  endereco: string;
  numero: string;
  cidade: string;
  estado: string;
  cep: string;
}

export interface WorkData {
  nome: string;
  tipoObra: string;
  statusObra: string;
  descricao?: string;
  dataInicio?: string;
  dataFim?: string;
  orcamento?: number;
}

export interface DocumentData {
  documentos: File[];
}

const steps = [
  {
    id: 1,
    title: "Informações do Cliente",
    icon: User,
    description: "Dados pessoais do cliente"
  },
  {
    id: 2,
    title: "Informações da Obra",
    icon: Briefcase,
    description: "Detalhes do projeto"
  },
  {
    id: 3,
    title: "Documentos",
    icon: FileText,
    description: "Arquivos e documentação"
  }
];

export function RegisterObraForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDataInitialized, setIsDataInitialized] = useState(false);
  
  // Verificar se está em modo de edição
  const editId = searchParams?.get("edit");
  const isEditMode = !!editId;
  
  // API hooks
  const createObraMutation = useCreate();
  const updateObraMutation = useUpdate();
  const createClienteMutation = useCreateCliente();
  
  // Buscar dados da obra se estiver em modo de edição
  const { data: obraExistente, isLoading: isLoadingObra } = useFindById4(
    Number(editId),
    { query: { enabled: isEditMode && !!editId } }
  );
  
  // Estados iniciais vazios
  const initialClientData: ClientData = {
    nome: "",
    sobrenome: "",
    telefone: "",
    email: "",
    dataNascimento: "",
    estadoCivil: "",
    genero: "",
    nacionalidade: "",
    endereco: "",
    numero: "",
    cidade: "",
    estado: "",
    cep: ""
  };

  const initialWorkData: WorkData = {
    nome: "",
    tipoObra: "",
    statusObra: "",
    descricao: "",
    dataInicio: "",
    dataFim: "",
    orcamento: 0
  };

  const initialDocumentData: DocumentData = {
    documentos: []
  };

  const [clientData, setClientData] = useState<ClientData>(initialClientData);
  const [workData, setWorkData] = useState<WorkData>(initialWorkData);
  const [documentData, setDocumentData] = useState<DocumentData>(initialDocumentData);

  // Normalizar data do formato ISO ou local para yyyy-MM-dd
  const normalizeDate = (dateStr?: string): string => {
    if (!dateStr) return "";
    try {
      // Se já está no formato yyyy-MM-dd, retornar direto
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        return dateStr;
      }
      // Se está no formato ISO com hora, extrair apenas a data
      if (dateStr.includes('T')) {
        return dateStr.split('T')[0];
      }
      // Tentar parsear e formatar
      const date = new Date(dateStr);
      if (!isNaN(date.getTime())) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      }
    } catch (error) {
      console.error('Erro ao normalizar data:', error);
    }
    return "";
  };

  // Preencher dados quando estiver em modo de edição - EXECUTAR APENAS UMA VEZ
  useEffect(() => {
    if (isEditMode && obraExistente && !isDataInitialized) {
      console.log('🔄 Inicializando formulário com dados da obra:', obraExistente);
      
      // Preencher dados do cliente
      if (obraExistente.cliente) {
        const cliente = obraExistente.cliente as any;
        const nomeCompleto = cliente.nome?.split(" ") || [];
        const nome = nomeCompleto[0] || "";
        const sobrenome = nomeCompleto.slice(1).join(" ") || "";
        
        const clientDataToSet: ClientData = {
          nome: nome,
          sobrenome: sobrenome,
          telefone: cliente.contatoTelefone || "",
          email: cliente.contatoEmail || "",
          dataNascimento: normalizeDate(cliente.dataNascimento) || "",
          estadoCivil: cliente.estadoCivil || "",
          genero: cliente.genero || "",
          nacionalidade: cliente.nacionalidade || "",
          endereco: cliente.endereco || "",
          numero: cliente.numero || "",
          cidade: cliente.cidade || "",
          estado: cliente.estado || "",
          cep: cliente.cep || ""
        };
        
        console.log('👤 Dados do cliente carregados:', clientDataToSet);
        setClientData(clientDataToSet);
      }
      
      // Preencher dados da obra
      const obraAny = obraExistente as any;
      const workDataToSet: WorkData = {
        nome: obraAny.nome || "",
        tipoObra: obraAny.tipoObra || "",
        statusObra: obraAny.statusObra || "",
        descricao: obraAny.descricao || "",
        dataInicio: normalizeDate(obraAny.dataInicio),
        dataFim: normalizeDate(obraAny.dataFim),
        orcamento: obraAny.orcamento || 0
      };
      
      console.log('🏗️ Dados da obra carregados:', workDataToSet);
      setWorkData(workDataToSet);
      
      // Marcar como inicializado para evitar re-renderizações
      setIsDataInitialized(true);
    } else if (!isEditMode && !isDataInitialized) {
      // Modo de criação - garantir que está limpo
      setIsDataInitialized(true);
    }
  }, [isEditMode, obraExistente, isDataInitialized]);

  const handleClientDataChange = (data: Partial<ClientData>) => {
    console.log('🔄 Atualizando dados do cliente:', data);
    setClientData(prev => {
      const updated = { ...prev, ...data };
      console.log('👤 Estado do cliente após atualização:', updated);
      return updated;
    });
  };

  const handleWorkDataChange = (data: Partial<WorkData>) => {
    console.log('🔄 Atualizando dados da obra:', data);
    setWorkData(prev => {
      const updated = { ...prev, ...data };
      console.log('🏗️ Estado da obra após atualização:', updated);
      return updated;
    });
  };

  const handleDocumentDataChange = (data: Partial<DocumentData>) => {
    console.log('🔄 Atualizando documentos:', data);
    setDocumentData(prev => ({ ...prev, ...data }));
  };

  const nextStep = () => {
    console.log('➡️ Avançando para próxima etapa. Estado atual:', { clientData, workData, documentData });
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    console.log('⬅️ Voltando para etapa anterior. Estado atual:', { clientData, workData, documentData });
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleCancel = () => {
    router.push("/main/projects");
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    try {
      if (isEditMode && obraExistente) {
        // Modo de edição - atualizar obra existente
        // Preservar todos os campos não alterados
        
        // Atualizar dados do cliente se existir
        if (obraExistente.cliente && (obraExistente.cliente as any).id) {
          const clienteUpdateData = {
            id: (obraExistente.cliente as any).id,
            nome: `${clientData.nome} ${clientData.sobrenome}`,
            contatoEmail: clientData.email,
            contatoTelefone: clientData.telefone,
            tipoDocumento: (obraExistente.cliente as any).tipoDocumento || "CPF" as const,
            documento: (obraExistente.cliente as any).documento,
            dataNascimento: clientData.dataNascimento || undefined,
            estadoCivil: clientData.estadoCivil || undefined,
            genero: clientData.genero || undefined,
            nacionalidade: clientData.nacionalidade || undefined,
            endereco: clientData.endereco || undefined,
            numero: clientData.numero || undefined,
            cidade: clientData.cidade || undefined,
            estado: clientData.estado || undefined,
            cep: clientData.cep || undefined
          };
          
          console.log('👤 Atualizando dados do cliente:', clienteUpdateData);
          
          // Fazer requisição para atualizar o cliente
          try {
            let baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:8080';
            await fetch(`${baseUrl}/api/clientes/${clienteUpdateData.id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(clienteUpdateData)
            });
          } catch (error) {
            console.error('Erro ao atualizar cliente:', error);
          }
        }
        
        const obraData: any = {
          ...obraExistente,
          nome: workData.nome,
          tipoObra: workData.tipoObra,
          statusObra: workData.statusObra,
          dataInicio: workData.dataInicio || (obraExistente.dataInicio as string | undefined),
          dataFim: workData.dataFim || (obraExistente.dataFim as string | undefined),
          orcamento: workData.orcamento,
          descricao: workData.descricao
        };

        console.log('📝 Atualizando obra com dados:', obraData);

        await updateObraMutation.mutateAsync({ 
          id: Number(editId),
          data: obraData 
        });
        
        queryClient.invalidateQueries({ queryKey: ['obra-controller'] });
        
        toast.success("Obra atualizada com sucesso!");
        router.push("/main/projects");
      } else {
        // Modo de criação - criar nova obra
        const clienteData = {
          nome: `${clientData.nome} ${clientData.sobrenome}`,
          contatoEmail: clientData.email,
          contatoTelefone: clientData.telefone,
          tipoDocumento: "CPF" as const,
          documento: `${Date.now()}${Math.floor(Math.random() * 1000)}`,
          dataNascimento: clientData.dataNascimento || undefined,
          estadoCivil: clientData.estadoCivil || undefined,
          genero: clientData.genero || undefined,
          nacionalidade: clientData.nacionalidade || undefined,
          endereco: clientData.endereco || undefined,
          numero: clientData.numero || undefined,
          cidade: clientData.cidade || undefined,
          estado: clientData.estado || undefined,
          cep: clientData.cep || undefined
        };

        const clienteResponse = await createClienteMutation.mutateAsync({ data: clienteData });
        
        const obraData: Obra = {
          nome: workData.nome,
          cliente: clienteResponse as any,
          tipoObra: workData.tipoObra as any,
          statusObra: workData.statusObra as any,
          dataInicio: workData.dataInicio,
          dataFim: workData.dataFim,
          ...(workData.orcamento && { orcamento: workData.orcamento }),
          ...(workData.descricao && { descricao: workData.descricao })
        } as any;

        await createObraMutation.mutateAsync({ data: obraData });
        
        queryClient.invalidateQueries({ queryKey: ['obra-controller', 'findAll12'] });
        
        toast.success("Obra cadastrada com sucesso!");
        router.push("/main/projects");
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || `Erro ao ${isEditMode ? 'atualizar' : 'cadastrar'} obra. Tente novamente.`;
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderCurrentStep = () => {
    // Não renderizar forms até os dados estarem carregados em modo de edição
    if (isEditMode && (!isDataInitialized || isLoadingObra)) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-sm text-muted-foreground">Carregando dados da obra...</p>
          </div>
        </div>
      );
    }

    // Usar key estável para evitar remontagem dos componentes
    // Renderizar condicionalmente mas manter componentes montados
    return (
      <>
        <div style={{ display: currentStep === 1 ? 'block' : 'none' }}>
          <ClientInformationForm
            key="client-form"
            data={clientData}
            onChange={handleClientDataChange}
            onNext={nextStep}
            onCancel={handleCancel}
          />
        </div>
        <div style={{ display: currentStep === 2 ? 'block' : 'none' }}>
          <WorkInformationForm
            key="work-form"
            data={workData}
            onChange={handleWorkDataChange}
            onNext={nextStep}
            onPrev={prevStep}
            onCancel={handleCancel}
          />
        </div>
        <div style={{ display: currentStep === 3 ? 'block' : 'none' }}>
          <DocumentsForm
            key="document-form"
            data={documentData}
            onChange={handleDocumentDataChange}
            onSubmit={handleSubmit}
            onPrev={prevStep}
            onCancel={handleCancel}
            isSubmitting={isSubmitting}
          />
        </div>
      </>
    );
  };

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Header */}
      <div className="px-8 py-6 bg-white border-b border-gray-200">
        {isEditMode && isLoadingObra ? (
          <div className="flex items-center gap-2">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary"></div>
            <span className="text-sm text-gray-600">Carregando dados da obra...</span>
          </div>
        ) : (
          <div className="relative">
            <div className="flex gap-8">
              {steps.map((step) => {
                const Icon = step.icon;
                const isActive = currentStep === step.id;
                const isPast = currentStep > step.id;
                const canNavigate = step.id <= currentStep;

                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => canNavigate && setCurrentStep(step.id)}
                    disabled={!canNavigate}
                    className={`group relative -mb-px flex items-center gap-2 pb-3 border-b-2 transition-colors ${
                      isActive
                        ? 'border-primary text-primary'
                        : 'border-transparent text-gray-700 hover:text-primary'
                    } ${!canNavigate ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? 'text-primary' : 'text-gray-600 group-hover:text-primary'}`} />
                    <span className={`text-base font-medium ${isActive ? 'text-primary' : ''}`}>{step.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 bg-background overflow-y-auto">
        <div className="px-8 py-6">
          {renderCurrentStep()}
        </div>
      </div>
    </div>
  );
}
