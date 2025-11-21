import React, { useState, useRef } from 'react';
import { Upload, X, Image, AlertCircle } from 'lucide-react';
import { clsx } from 'clsx';

export interface LogoUploadProps {
  currentLogo?: string;
  onUpload: (file: File) => Promise<void>;
  onRemove?: () => void;
  isUploading?: boolean;
  disabled?: boolean;
  className?: string;
  maxSize?: number; // em MB
  acceptedTypes?: string[];
}

export const LogoUpload: React.FC<LogoUploadProps> = ({
  currentLogo,
  onUpload,
  onRemove,
  isUploading = false,
  disabled = false,
  className,
  maxSize = 2,
  acceptedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'],
}) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): string | null => {
    // Validar tipo
    if (!acceptedTypes.includes(file.type)) {
      return 'Tipo de arquivo não suportado. Use JPEG, PNG, WebP ou SVG.';
    }

    // Validar tamanho
    const maxSizeBytes = maxSize * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      return `Arquivo muito grande. Tamanho máximo: ${maxSize}MB.`;
    }

    return null;
  };

  const handleFileSelect = async (file: File) => {
    setError(null);

    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    // Criar preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    try {
      await onUpload(file);
      setPreview(null); // Limpar preview após sucesso
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Erro ao fazer upload');
      setPreview(null);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (disabled || isUploading) return;

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled && !isUploading) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleClick = () => {
    if (!disabled && !isUploading) {
      fileInputRef.current?.click();
    }
  };

  const handleRemove = () => {
    if (onRemove) {
      onRemove();
    }
    setPreview(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const displayImage = preview || currentLogo;

  return (
    <div className={clsx('space-y-4', className)}>
      {/* Área de upload */}
      <div
        className={clsx(
          'relative border-2 border-dashed rounded-lg transition-colors',
          'flex flex-col items-center justify-center p-6 min-h-[200px]',
          {
            'border-primary-300 bg-primary-50': isDragging && !disabled,
            'border-gray-300 hover:border-gray-400': !isDragging && !disabled,
            'border-gray-200 bg-gray-50 cursor-not-allowed': disabled,
            'cursor-pointer': !disabled && !isUploading,
          }
        )}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={handleClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={acceptedTypes.join(',')}
          onChange={handleInputChange}
          disabled={disabled || isUploading}
          className="hidden"
        />

        {displayImage ? (
          <div className="relative">
            <img
              src={displayImage}
              alt="Logo da empresa"
              className="max-w-full max-h-32 object-contain rounded"
            />
            
            {/* Botão de remover */}
            {!disabled && !isUploading && onRemove && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove();
                }}
                className={clsx(
                  'absolute -top-2 -right-2 p-1 rounded-full',
                  'bg-red-500 text-white hover:bg-red-600',
                  'transition-colors shadow-sm'
                )}
              >
                <X size={16} />
              </button>
            )}

            {/* Overlay de loading */}
            {isUploading && (
              <div className="absolute inset-0 bg-black bg-opacity-50 rounded flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center">
            {isUploading ? (
              <div className="space-y-2">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
                <p className="text-sm text-gray-600">Fazendo upload...</p>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="mx-auto h-12 w-12 text-gray-400">
                  {isDragging ? <Upload size={48} /> : <Image size={48} />}
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-900">
                    {isDragging ? 'Solte o arquivo aqui' : 'Clique para fazer upload'}
                  </p>
                  <p className="text-xs text-gray-500">
                    ou arraste e solte um arquivo
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Informações e erro */}
      <div className="space-y-2">
        {/* Informações sobre o upload */}
        <div className="text-xs text-gray-500">
          <p>Formatos aceitos: JPEG, PNG, WebP, SVG</p>
          <p>Tamanho máximo: {maxSize}MB</p>
        </div>

        {/* Mensagem de erro */}
        {error && (
          <div className="flex items-center space-x-2 text-sm text-red-600">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default LogoUpload;