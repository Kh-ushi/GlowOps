import { useState, useRef } from 'react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Upload, FileText, X, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function DataUploadPage() {
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.name.endsWith('.csv')) {
      setFile(droppedFile);
      setResult(null);
    } else {
      toast.error('Please drop a CSV file');
    }
  };

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setResult(null);
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setResult(null);
    try {
      const data = await api.uploadCSV(file);
      setResult(data);
      if (data.success) {
        toast.success(data.message);
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      const msg = err.response?.data?.detail || 'Upload failed. Please try again.';
      setResult({ success: false, message: msg });
      toast.error(msg);
    } finally {
      setUploading(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  };

  return (
    <div className="animate-fade-in" data-testid="data-upload-page">
      <div className="mb-8">
        <h2 className="text-2xl sm:text-3xl tracking-tight font-medium text-slate-800" style={{ fontFamily: 'Manrope, sans-serif' }}>
          Data Upload
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Upload a CSV file to populate your inventory dashboard
        </p>
      </div>

      <div className="max-w-2xl">
        {/* Dropzone */}
        <div
          className={`dropzone rounded-sm p-12 text-center min-h-[40vh] flex flex-col items-center justify-center ${
            dragOver ? 'drag-over' : ''
          } ${file ? 'has-file' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !file && fileInputRef.current?.click()}
          data-testid="dropzone"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileSelect}
            className="hidden"
            data-testid="file-input"
          />

          {!file ? (
            <>
              <div className="w-14 h-14 rounded-sm bg-slate-100 flex items-center justify-center mb-5">
                <Upload size={24} strokeWidth={1.4} className="text-slate-400" />
              </div>
              <p className="text-sm font-medium text-slate-700 mb-1" style={{ fontFamily: 'Manrope, sans-serif' }}>
                Drop your CSV file here
              </p>
              <p className="text-xs text-slate-400">
                or click to browse
              </p>
              <div className="mt-6 px-4 py-2 bg-slate-50 rounded-sm border border-slate-200">
                <p className="text-[10px] tracking-[0.15em] uppercase text-slate-500 font-semibold">
                  Expected Format
                </p>
                <p className="text-xs text-slate-600 mt-1 font-mono">
                  Product Name, Category, Sales, Stock, Date
                </p>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-4 w-full max-w-md">
              <div className="w-12 h-12 rounded-sm bg-[#0F5B5D]/10 flex items-center justify-center flex-shrink-0">
                <FileText size={22} className="text-[#0F5B5D]" />
              </div>
              <div className="flex-1 text-left">
                <p className="text-sm font-medium text-slate-800 truncate">{file.name}</p>
                <p className="text-xs text-slate-500">{formatFileSize(file.size)}</p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); handleRemoveFile(); }}
                className="w-8 h-8 rounded-sm flex items-center justify-center hover:bg-slate-100 transition-colors"
                data-testid="remove-file-button"
              >
                <X size={16} className="text-slate-400" />
              </button>
            </div>
          )}
        </div>

        {/* Upload Button */}
        <div className="mt-6 flex items-center gap-4">
          <Button
            onClick={handleUpload}
            disabled={!file || uploading}
            className="rounded-sm bg-[#0F5B5D] hover:bg-[#0C4A4C] text-white px-8 h-10"
            data-testid="upload-csv-button"
          >
            {uploading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Upload size={16} />
                Upload & Process Data
              </>
            )}
          </Button>
        </div>

        {/* Result Message */}
        {result && (
          <div
            className={`mt-6 p-4 rounded-sm border flex items-start gap-3 animate-fade-in-up ${
              result.success
                ? 'bg-green-50/50 border-green-200'
                : 'bg-red-50/50 border-red-200'
            }`}
            data-testid="upload-result"
          >
            {result.success ? (
              <CheckCircle2 size={18} className="text-[#2D7D46] mt-0.5 flex-shrink-0" />
            ) : (
              <AlertCircle size={18} className="text-[#D93838] mt-0.5 flex-shrink-0" />
            )}
            <div>
              <p className={`text-sm font-medium ${result.success ? 'text-[#2D7D46]' : 'text-[#D93838]'}`}>
                {result.success ? 'Upload Successful' : 'Upload Failed'}
              </p>
              <p className="text-xs text-slate-600 mt-0.5">{result.message}</p>
              {result.skippedRows > 0 && (
                <p className="text-xs text-amber-600 mt-1">
                  {result.skippedRows} row(s) skipped due to validation errors
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
