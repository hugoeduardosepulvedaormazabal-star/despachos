
import React, { useRef } from 'react';

interface FileUploaderProps {
  onFileSelect: (file: File) => void;
  isLoading: boolean;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onFileSelect, isLoading }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div 
      className={`relative group cursor-pointer rounded-3xl border-2 border-dashed transition-all duration-300 ease-in-out p-12 text-center 
        ${isLoading ? 'border-red-300 bg-red-50 cursor-wait' : 'border-slate-300 hover:border-red-400 hover:bg-slate-50 bg-white shadow-sm'}`}
      onClick={!isLoading ? triggerUpload : undefined}
    >
      <input 
        type="file" 
        ref={fileInputRef}
        onChange={handleInputChange}
        className="hidden"
        accept=".xlsx,.xls,.csv,.txt,.log"
      />
      
      <div className="flex flex-col items-center gap-4">
        {isLoading ? (
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-red-600 font-bold animate-pulse">PROCESANDO REPORTE LIMATCO...</p>
          </div>
        ) : (
          <>
            <div className="w-20 h-20 bg-red-50 rounded-2xl flex items-center justify-center text-red-600 group-hover:scale-110 transition-transform shadow-inner">
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <div className="space-y-1">
              <p className="text-xl font-bold text-slate-700">Subir reporte para despacho</p>
              <p className="text-slate-400 text-sm">Arrastra aquí el archivo Excel del sistema</p>
            </div>
            <div className="px-8 py-2.5 bg-red-600 text-white rounded-full font-bold shadow-lg group-hover:bg-red-700 transition-all transform group-hover:-translate-y-1">
              Seleccionar Archivo
            </div>
          </>
        )}
      </div>
    </div>
  );
};
