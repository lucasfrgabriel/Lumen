"use client";

import { useState } from "react";
import { Upload, FileText, X, Check } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { InputFile } from "@/app/components/ui/input-file";
import type { DocumentData } from "./RegisterObraForm";

interface DocumentsFormProps {
  data: DocumentData;
  onChange: (data: Partial<DocumentData>) => void;
  onSubmit: () => void;
  onPrev: () => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

interface DocumentItem {
  id: string;
  file: File;
  name: string;
  size: string;
  type: string;
}

const acceptedFileTypes = [
  '.pdf',
  '.doc',
  '.docx',
  '.xls',
  '.xlsx',
  '.jpg',
  '.jpeg',
  '.png',
  '.gif',
  '.tiff',
  '.bmp'
];

const maxFileSize = 10 * 1024 * 1024; // 10MB

export function DocumentsForm({ data, onChange, onSubmit, onPrev, onCancel, isSubmitting = false }: DocumentsFormProps) {
  const [uploadedDocuments, setUploadedDocuments] = useState<DocumentItem[]>([]);
  const [errors, setErrors] = useState<string[]>([]);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const validateFile = (file: File): string | null => {
    // Check file size
    if (file.size > maxFileSize) {
      return `Arquivo ${file.name} é muito grande. Tamanho máximo: ${formatFileSize(maxFileSize)}`;
    }

    // Check file type
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!acceptedFileTypes.includes(fileExtension)) {
      return `Tipo de arquivo não suportado para ${file.name}. Tipos aceitos: ${acceptedFileTypes.join(', ')}`;
    }

    return null;
  };

  const handleFileUpload = (files: File[]) => {
    if (!files || files.length === 0) return;

    const newErrors: string[] = [];
    const newDocuments: DocumentItem[] = [];

    Array.from(files).forEach((file) => {
      const error = validateFile(file);
      if (error) {
        newErrors.push(error);
      } else {
        const documentItem: DocumentItem = {
          id: Math.random().toString(36).substr(2, 9),
          file,
          name: file.name,
          size: formatFileSize(file.size),
          type: file.type || 'application/octet-stream'
        };
        newDocuments.push(documentItem);
      }
    });

    if (newErrors.length > 0) {
      setErrors(newErrors);
    } else {
      setErrors([]);
      const updatedDocuments = [...uploadedDocuments, ...newDocuments];
      setUploadedDocuments(updatedDocuments);
      onChange({ documentos: updatedDocuments.map(doc => doc.file) });
    }
  };

  const removeDocument = (id: string) => {
    const updatedDocuments = uploadedDocuments.filter(doc => doc.id !== id);
    setUploadedDocuments(updatedDocuments);
    onChange({ documentos: updatedDocuments.map(doc => doc.file) });
  };

  const handleSubmit = () => {
    // For now, we'll just proceed. In a real implementation, you might want to validate
    // that certain required documents are uploaded
    onSubmit();
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) {
      return '🖼️';
    } else if (type.includes('pdf')) {
      return '📄';
    } else if (type.includes('word') || type.includes('document')) {
      return '📝';
    } else if (type.includes('excel') || type.includes('spreadsheet')) {
      return '📊';
    } else {
      return '📎';
    }
  };

  return (
    <div className="w-full">
      <div className="bg-white rounded-lg p-8">

        <div className="space-y-6">
          {/* Upload Area */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Adicionar Documentos
            </h3>
            <p className="text-xs text-gray-400 mb-4">
              Tipos aceitos: PDF, DOC, DOCX, XLS, XLSX, JPG, PNG, GIF, TIFF, BMP
              <br />
              Tamanho máximo: 10MB por arquivo
            </p>
            
            <InputFile
              name="documents"
              onFileChange={(files) => handleFileUpload(files)}
              accept={acceptedFileTypes.join(',')}
              multiple
            />
          </div>

          {/* Error Messages */}
          {errors.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h4 className="text-sm font-medium text-red-800 mb-2">
                Erros encontrados:
              </h4>
              <ul className="text-sm text-red-700 space-y-1">
                {errors.map((error, index) => (
                  <li key={index}>• {error}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Uploaded Documents List */}
          {uploadedDocuments.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">
                Documentos Adicionados ({uploadedDocuments.length})
              </h3>
              
              <div className="space-y-3">
                {uploadedDocuments.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg bg-gray-50"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{getFileIcon(doc.type)}</span>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {doc.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {doc.size} • {doc.type}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Check className="w-5 h-5 text-green-500" />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeDocument(doc.id)}
                        className="p-1 hover:bg-red-100 text-red-600"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Optional Documents Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="text-sm font-medium text-blue-800 mb-2">
              Documentos Recomendados:
            </h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Contrato de obra</li>
              <li>• Projeto arquitetônico</li>
              <li>• Licenças e autorizações</li>
              <li>• Orçamento detalhado</li>
              <li>• Cronograma de execução</li>
              <li>• Fotos do local (antes da obra)</li>
            </ul>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 mt-8 pt-6 border-t border-gray-200">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="px-6"
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onPrev}
            className="px-6"
          >
            Anterior
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-6 bg-primary hover:bg-primary/90 text-white disabled:opacity-50"
          >
            {isSubmitting ? "Cadastrando..." : "Finalizar Cadastro"}
          </Button>
        </div>
      </div>
    </div>
  );
}
