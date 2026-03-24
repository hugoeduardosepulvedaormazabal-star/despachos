
export interface FileData {
  name: string;
  originalPreview: string;
  processedPreview: string;
  processedBlob: Blob;
  mimeType: string;
  size: number;
  isExcel: boolean;
}

export interface ProcessingResult {
  success: boolean;
  message: string;
  data?: FileData;
}
