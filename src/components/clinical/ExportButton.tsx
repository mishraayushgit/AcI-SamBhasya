import React, { useState } from 'react';
import { Download, FileDown, FileCode, Check } from 'lucide-react';
import { ExportFormat } from '../../types/clinical';
import { apiClient } from '../../services/apiClient';
import { Button } from '../ui/Button';
import { cn } from '../../utils/cn';

export interface ExportButtonProps {
  encounterId: string;
  disabled?: boolean;
  className?: string;
}

export const ExportButton: React.FC<ExportButtonProps> = ({
  encounterId,
  disabled = false,
  className,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [downloadingFormat, setDownloadingFormat] = useState<ExportFormat | null>(null);

  const handleExport = async (format: ExportFormat) => {
    try {
      setDownloadingFormat(format);
      const blob = await apiClient.downloadExport(encounterId, format);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ACI_SAMBHASYA_Encounter_${encounterId}.${format === 'fhir' ? 'json' : format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch {
      // Fallback direct URL opening
      const directUrl = apiClient.getExportUrl(encounterId, format);
      window.open(directUrl, '_blank');
    } finally {
      setDownloadingFormat(null);
      setIsOpen(false);
    }
  };

  return (
    <div className={cn('relative inline-block text-left', className)}>
      <Button
        variant="outline"
        size="sm"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        leftIcon={<Download className="w-3.5 h-3.5" />}
      >
        Export Document
      </Button>

      {isOpen && (
        <div className="absolute right-0 mt-1.5 w-44 rounded-md bg-white border border-slate-200 shadow-lg py-1 z-30 text-xs">
          <div className="px-3 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
            Export Format
          </div>

          <button
            onClick={() => handleExport('pdf')}
            disabled={downloadingFormat !== null}
            className="w-full flex items-center gap-2 px-3 py-1.5 text-left text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5 text-rose-600" />
            <span>Clinical PDF Summary</span>
          </button>

          <button
            onClick={() => handleExport('docx')}
            disabled={downloadingFormat !== null}
            className="w-full flex items-center gap-2 px-3 py-1.5 text-left text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5 text-blue-600" />
            <span>Microsoft Word (.docx)</span>
          </button>

          <button
            onClick={() => handleExport('fhir')}
            disabled={downloadingFormat !== null}
            className="w-full flex items-center gap-2 px-3 py-1.5 text-left text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <FileCode className="w-3.5 h-3.5 text-teal-600" />
            <span>FHIR R4 JSON Bundle</span>
          </button>
        </div>
      )}
    </div>
  );
};
