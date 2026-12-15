import { useState, useRef } from 'react';
import { UploadCloud, FileText, Image as ImageIcon, X, AlertCircle } from 'lucide-react';

export default function FileUpload({ onFileSelect, selectedFile, onFileRemove }) {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
  const maxSizeBytes = 10 * 1024 * 1024; // 10MB

  const handleFiles = (files) => {
    setError('');
    if (!files || files.length === 0) return;

    const file = files[0];

    if (!allowedTypes.includes(file.type)) {
      setError('Unsupported file type. Please upload a PDF, JPG, or PNG document.');
      return;
    }

    if (file.size > maxSizeBytes) {
      setError('File size exceeds the 10 MB limit.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const fileData = {
        file,
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
        type: file.type,
        dataUrl: e.target.result,
      };
      onFileSelect(fileData);
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  return (
    <div className="w-full">
      {selectedFile ? (
        <div className="flex items-center justify-between p-3.5 bg-slate-900/90 border border-slate-700/80 rounded-xl">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center shrink-0">
              {selectedFile.type.includes('image') ? (
                <ImageIcon className="w-5 h-5 text-orange-400" />
              ) : (
                <FileText className="w-5 h-5 text-orange-400" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-200 truncate">{selectedFile.name}</p>
              <p className="text-xs text-slate-400">{selectedFile.size}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onFileRemove}
            className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
            title="Remove attachment"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div>
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all duration-150 ${
              dragActive
                ? 'border-orange-500 bg-orange-500/5'
                : 'border-slate-700/80 hover:border-slate-600 bg-slate-900/40 hover:bg-slate-900/70'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => handleFiles(e.target.files)}
              className="hidden"
            />
            <div className="flex flex-col items-center justify-center gap-2">
              <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400">
                <UploadCloud className="w-5 h-5 text-slate-300" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-200">
                  <span className="text-[#FF5C00] hover:underline">Click to upload document</span> or drag and drop
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  PDF, JPG, or PNG receipts, marksheet, or fee screenshots (max 10MB)
                </p>
              </div>
            </div>
          </div>
          {error && (
            <div className="flex items-center gap-1.5 text-rose-400 text-xs mt-2 font-medium">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
