
import React, { useState } from 'react';
import { Header } from './components/Header';
import { FileUploader } from './components/FileUploader';
import ResultViewFull from './components/ResultView';
import { FileData } from './types';
import * as XLSX from 'xlsx';
import ExcelJS from 'exceljs';

const App: React.FC = () => {
  const [fileData, setFileData] = useState<FileData | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const findColumnIndex = (headers: any[], searchTerm: string, fallback: number, exact: boolean = false): number => {
    let idx = headers.findIndex((h: any) => 
      typeof h === 'string' && h.trim().toUpperCase() === searchTerm.toUpperCase()
    );
    
    if (idx === -1 && !exact) {
      idx = headers.findIndex((h: any) => 
        typeof h === 'string' && h.toUpperCase().includes(searchTerm.toUpperCase())
      );
    }
    
    return idx !== -1 ? idx : fallback;
  };

  const handleFileSelect = async (file: File) => {
    setIsProcessing(true);
    const isExcel = file.name.endsWith('.xlsx') || file.name.endsWith('.xls');
    
    try {
      if (isExcel) {
        const arrayBuffer = await file.arrayBuffer();
        const workbookReader = XLSX.read(arrayBuffer, { type: 'array', cellDates: true });
        const firstSheetName = workbookReader.SheetNames[0];
        const worksheetReader = workbookReader.Sheets[firstSheetName];
        
        const data = XLSX.utils.sheet_to_json<any[]>(worksheetReader, { header: 1 });
        const originalPreview = data.slice(0, 15).map(row => row.join('\t')).join('\n');
        
        let rows = data.slice(7); 
        if (rows.length === 0) throw new Error("El archivo no contiene suficientes datos para procesar.");

        const headers = rows[0] || [];
        
        const priorityFechaCandidates = ['FECHA ENTREGA', 'F. ENTREGA', 'FECHA EMISION', 'FECHA', 'F. EMISION', 'FECHA DOCUMENTO'];
        let detectedFechaIndex = -1;
        for (const term of priorityFechaCandidates) {
          const idx = headers.findIndex((h: any) => 
            typeof h === 'string' && h.trim().toUpperCase() === term
          );
          if (idx !== -1) {
            detectedFechaIndex = idx;
            break;
          }
        }
        
        if (detectedFechaIndex === -1) {
          detectedFechaIndex = headers.findIndex((h: any) => 
            typeof h === 'string' && (h.toUpperCase().includes('FECHA') || h.toUpperCase().includes('F.'))
          );
        }
        
        const indices = {
          fecha: detectedFechaIndex !== -1 ? detectedFechaIndex : 0, 
          sucursal: findColumnIndex(headers, 'SUCURSAL', 11, true),
          numero: findColumnIndex(headers, 'NUMERO', 1),
          estadoPago: findColumnIndex(headers, 'ESTADO DE PAGO', 2),
          despacho: findColumnIndex(headers, 'DESPACHO', 4),
          comuna: findColumnIndex(headers, 'COMUNA', 18),
          peso: findColumnIndex(headers, 'PESO', 16),
          vendedor: findColumnIndex(headers, 'VENDEDOR', 15),
          telRecibe: findColumnIndex(headers, 'TELEFONO RECIBE', 17),
          correo: findColumnIndex(headers, 'CORREO', 21),
          docPadre: findColumnIndex(headers, 'DOC PADRE', 22),
          observacion: findColumnIndex(headers, 'OBSERVACION', 23),
          sucursalQue: findColumnIndex(headers, 'SUCURSAL QUE', 24),
          documento: findColumnIndex(headers, 'DOCUMENTO', 0),
          emision: findColumnIndex(headers, 'EMISION', -1)
        };

        // Nuevo orden solicitado: Sucursal que (1), Emisión (2), Resto igual
        const sourceMapping = [
          indices.sucursalQue,
          indices.emision,
          indices.fecha,
          indices.sucursal,
          indices.numero,
          indices.estadoPago,
          indices.despacho,
          indices.comuna,
          indices.peso,
          indices.vendedor,
          indices.telRecibe,
          indices.correo,
          indices.docPadre,
          indices.observacion,
          indices.documento
        ];

        const filteredRows = rows.filter((row, rowIndex) => {
          if (rowIndex === 0) return true;
          if (!Array.isArray(row)) return false;
          
          const docValue = String(row[indices.documento] || '').toUpperCase().trim();
          const isBoletaOrFactura = docValue.includes('BOLETA') || docValue.includes('FACTURA');
          const isGuiaExclusion = docValue.includes('GUIA ELECTRONICA DESPACHO FACTURAS');
          const isDocMatch = isBoletaOrFactura && !isGuiaExclusion;

          const despachoValue = String(row[indices.despacho] || '').trim();
          const isDespachoMatch = despachoValue.startsWith('03') || despachoValue.startsWith('05');
          
          const sucursalQueValue = String(row[indices.sucursalQue] || '').trim().toUpperCase();
          const isSucursalMatch = [
            'L01 - INDEPENDENCIA', 
            'L03 - VESPUCIO', 
            'PROVEEDOR'
          ].includes(sucursalQueValue);
          
          return isDocMatch && isDespachoMatch && isSucursalMatch;
        });

        let processedRows: any[][] = filteredRows.map((row, rowIndex) => {
          const newRow: any[] = [];
          
          sourceMapping.forEach((srcIdx) => {
            if (rowIndex === 0) {
              const headerMap: Record<number, string> = {
                [indices.sucursalQue]: "Sucursal que",
                [indices.emision]: "Emision",
                [indices.fecha]: "Fecha Entreg",
                [indices.sucursal]: "Sucursal",
                [indices.numero]: "Numero",
                [indices.estadoPago]: "Estado de Pa",
                [indices.despacho]: "Despacho",
                [indices.comuna]: "Comuna",
                [indices.peso]: "Peso",
                [indices.vendedor]: "Vendedor",
                [indices.telRecibe]: "Telefono Rec",
                [indices.correo]: "Correo Recibo",
                [indices.docPadre]: "Doc Padre",
                [indices.observacion]: "Observacion",
                [indices.documento]: "Documento"
              };
              newRow.push(headerMap[srcIdx] || (srcIdx !== -1 ? headers[srcIdx] : "Campo") || "");
            } else {
              let cellValue = (srcIdx !== -1 && row[srcIdx] !== undefined) ? row[srcIdx] : "";
              if (srcIdx === indices.peso) {
                const numericWeight = parseFloat(String(cellValue));
                cellValue = !isNaN(numericWeight) ? Math.round(numericWeight) : cellValue;
              }
              if (srcIdx === indices.despacho) {
                cellValue = String(cellValue).toUpperCase();
              }
              if (srcIdx === indices.vendedor) {
                cellValue = String(cellValue).toUpperCase();
              }
              newRow.push(cellValue);
            }
          });
          return newRow;
        });

        // Crear Excel estilizado con ExcelJS
        const workbookWriter = new ExcelJS.Workbook();
        const worksheetWriter = workbookWriter.addWorksheet('REPORTE_LIMPIADO');
        
        processedRows.forEach((rowData, index) => {
          const row = worksheetWriter.addRow(rowData);
          
          // Estilos de borde para todas las filas activas
          row.eachCell({ includeEmpty: true }, (cell) => {
            cell.border = {
              top: { style: 'thin' },
              left: { style: 'thin' },
              bottom: { style: 'thin' },
              right: { style: 'thin' }
            };
          });

          // Estilos específicos para el encabezado (Fila 1)
          if (index === 0) {
            row.eachCell((cell) => {
              cell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FFDC2626' } // Rojo 600 corporativo
              };
              cell.font = {
                color: { argb: 'FFFFFFFF' }, // Blanco
                bold: true
              };
              cell.alignment = { vertical: 'middle', horizontal: 'center' };
            });
          }
        });

        // Ajuste automático de ancho de columnas
        worksheetWriter.columns.forEach(column => {
          column.width = 18;
        });

        const buffer = await workbookWriter.xlsx.writeBuffer();
        const processedBlob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });

        const processedPreview = processedRows.slice(0, 10).map(row => {
          return row.map(cell => {
            if (cell instanceof Date) return cell.toLocaleDateString('es-CL');
            return (cell === undefined || cell === null) ? "" : String(cell);
          }).join('\t');
        }).join('\n');

        setFileData({
          name: file.name,
          originalPreview,
          processedPreview,
          processedBlob,
          mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          size: file.size,
          isExcel: true
        });
      } else {
        alert("Sube un archivo Excel válido para proceder.");
      }
      setIsProcessing(false);
    } catch (error) {
      console.error(error);
      alert("Error crítico en el proceso LIMATCO: " + (error instanceof Error ? error.message : "Error desconocido"));
      setIsProcessing(false);
    }
  };

  const reset = () => setFileData(null);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 max-w-5xl">
        {!fileData ? (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="text-center space-y-3">
              <h2 className="text-4xl font-extrabold text-slate-800 tracking-tight uppercase">LIMATCO</h2>
              <p className="text-slate-500 text-lg italic tracking-tight">Gestión Profesional de Despachos</p>
            </div>
            
            <FileUploader onFileSelect={handleFileSelect} isLoading={isProcessing} />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-red-50 border border-red-100 p-6 rounded-2xl flex gap-4 items-center shadow-sm">
                <div className="w-12 h-12 bg-red-600 text-white rounded-xl flex items-center justify-center shrink-0 shadow-lg">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
                </div>
                <div className="space-y-1">
                  <p className="text-red-900 text-sm font-bold uppercase tracking-tight">Estructura Dinámica:</p>
                  <p className="text-red-800 text-xs">Columna A: **Sucursal que**. Columna B: **Emisión**. Columnas con bordes.</p>
                </div>
              </div>

              <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl flex gap-4 items-center shadow-sm">
                <div className="w-12 h-12 bg-white/10 text-white rounded-xl flex items-center justify-center shrink-0 shadow-lg">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <div className="space-y-1">
                  <p className="text-slate-100 text-sm font-bold uppercase tracking-tight">Integridad LIMATCO:</p>
                  <p className="text-slate-400 text-xs">Eliminación de 7 filas iniciales. Mayúsculas forzadas. Peso entero.</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center max-w-sm mx-auto shadow-sm">
              <p className="text-slate-500 text-[11px] font-bold uppercase tracking-widest leading-relaxed">
                El sistema garantiza la integridad de todos los datos procesados para LIMATCO.
              </p>
            </div>
          </div>
        ) : (
          <ResultViewFull data={fileData} onReset={reset} />
        )}
      </main>
      <footer className="py-10 text-center text-slate-400 text-xs font-medium uppercase tracking-widest">
        LIMATCO © {new Date().getFullYear()} - Logística & Distribución v14.8
      </footer>
    </div>
  );
};

export default App;
