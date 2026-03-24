
import React from 'react';
import { FileData } from '../types';

interface ResultViewProps {
  data: FileData;
  onReset: () => void;
}

export const ResultView: React.FC = () => {
  return null;
};

export const ResultViewFull: React.FC<ResultViewProps> = ({ data, onReset }) => {
  const downloadFile = () => {
    const url = URL.createObjectURL(data.processedBlob);
    const link = document.createElement('a');
    link.href = url;
    
    const now = new Date();
    const dateStr = now.getFullYear() + '-' + 
                    String(now.getMonth() + 1).padStart(2, '0') + '-' + 
                    String(now.getDate()).padStart(2, '0');
    const timeStr = String(now.getHours()).padStart(2, '0') + '-' + 
                    String(now.getMinutes()).padStart(2, '0') + '-' + 
                    String(now.getSeconds()).padStart(2, '0');
    
    const downloadName = `REPORTE_LIMATCO_${dateStr}_${timeStr}.XLSX`;
    
    link.download = downloadName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const columnLabels = [
    { pos: 'A', name: 'Sucursal que', highlight: true },
    { pos: 'B', name: 'Emisión', highlight: true },
    { pos: 'C', name: 'Fecha Entreg', highlight: true },
    { pos: 'D', name: 'Sucursal' },
    { pos: 'E', name: 'Numero' },
    { pos: 'F', name: 'Estado de Pa' },
    { pos: 'G', name: 'Despacho' },
    { pos: 'H', name: 'Comuna' },
    { pos: 'I', name: 'Peso' },
    { pos: 'J', name: 'Vendedor' },
    { pos: 'K', name: 'Telefono Rec' },
    { pos: 'L', name: 'Correo Recibo' },
    { pos: 'M', name: 'Doc Padre' },
    { pos: 'N', name: 'Observacion' },
    { pos: 'O', name: 'Documento' }
  ];

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></span>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Reporte Listo LIMATCO</h2>
          </div>
          <p className="text-slate-500 text-sm">Archivo original: <span className="font-mono font-bold text-red-600">{data.name}</span></p>
        </div>
        <div className="flex gap-3">
          <button onClick={onReset} className="px-4 py-2 border-2 border-slate-200 rounded-xl hover:bg-slate-100 transition-colors font-bold text-slate-600 uppercase text-xs tracking-widest">Nuevo</button>
          <button onClick={downloadFile} className="px-6 py-2 bg-red-600 text-white rounded-xl font-black hover:bg-red-700 shadow-xl flex items-center gap-2 transition-all transform hover:scale-105 active:scale-95">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
            DESCARGAR REPORTE
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm overflow-hidden">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Estructura de Exportación LIMATCO</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {columnLabels.map((col) => (
            <div key={col.pos} className={`p-3 rounded-xl border ${col.highlight ? 'bg-red-50 border-red-200 ring-2 ring-red-500/10' : 'bg-slate-50 border-slate-100'}`}>
              <span className={`text-xs font-black block ${col.highlight ? 'text-red-600' : 'text-slate-400'}`}>{col.pos}</span>
              <span className={`text-[11px] font-bold truncate block ${col.highlight ? 'text-red-900' : 'text-slate-700'}`}>{col.name}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Previsualización Operativa</h3>
          <div className="flex gap-2">
            <span className="text-[9px] bg-red-100 text-red-700 px-2 py-1 rounded-md font-black uppercase">Orden A-B-C Ajustado</span>
            <span className="text-[9px] bg-slate-100 text-slate-700 px-2 py-1 rounded-md font-black uppercase">Bordes Aplicados</span>
          </div>
        </div>
        <div className="bg-slate-900 rounded-3xl p-5 overflow-hidden border border-slate-800 h-[250px] shadow-2xl relative">
          <div className="absolute top-0 right-0 p-3 opacity-20 select-none pointer-events-none">
             <span className="text-4xl font-black text-white italic">LIMATCO</span>
          </div>
          <pre className="text-[10px] text-red-400 font-mono overflow-auto h-full scrollbar-thin scrollbar-thumb-slate-700 leading-relaxed">{data.processedPreview}</pre>
        </div>
      </div>
      
      <div className="bg-red-50 border border-red-100 rounded-2xl p-4 text-center">
        <p className="text-red-800 text-[10px] font-bold uppercase tracking-widest leading-relaxed">
          Proceso Certificado LIMATCO: Columnas A/B Reordenadas • Encabezado Corporativo • Celdas con Bordes
        </p>
      </div>
    </div>
  );
};

export default ResultViewFull;
