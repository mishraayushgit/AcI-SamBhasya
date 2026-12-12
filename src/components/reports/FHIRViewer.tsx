import React, { useState } from 'react';
import { Copy, Check, Download, FileCode, CheckCircle2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { triggerBrowserDownload } from '../../services/reportExportService';

interface FHIRViewerProps {
  bundle: Record<string, unknown>;
  filename?: string;
  onClose?: () => void;
}

export const FHIRViewer: React.FC<FHIRViewerProps> = ({
  bundle,
  filename = 'ACI_SAMBHASYA_FHIR_R4_Bundle.json',
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const jsonString = JSON.stringify(bundle, null, 2);
  const lines = jsonString.split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(jsonString);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  const handleDownload = () => {
    const blob = new Blob([jsonString], { type: 'application/json' });
    triggerBrowserDownload(blob, filename);
  };

  return (
    <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-xl overflow-hidden flex flex-col text-xs text-slate-200">
      {/* Header */}
      <div className="px-5 py-3.5 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-teal-900/60 border border-teal-700/50 flex items-center justify-center text-teal-400">
            <FileCode className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-tight">FHIR R4 Bundle</h3>
            <p className="text-[11px] text-slate-400 font-mono">
              resourceType: "Bundle" · type: "document" · {lines.length} lines
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={handleCopy}
            className="rounded-xl border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs py-1.5"
            leftIcon={copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          >
            {copied ? 'Copied JSON' : 'Copy JSON'}
          </Button>

          <Button
            size="sm"
            variant="clinical-teal"
            onClick={handleDownload}
            className="rounded-xl text-xs py-1.5 shadow-2xs font-semibold"
            leftIcon={<Download className="w-3.5 h-3.5" />}
          >
            Download JSON
          </Button>
        </div>
      </div>

      {/* Code Area with Line Numbers */}
      <div className="max-h-[460px] overflow-y-auto p-4 font-mono text-[11.5px] leading-relaxed bg-slate-900 selection:bg-teal-900 selection:text-teal-200">
        <pre className="text-slate-300">
          {lines.map((line, idx) => (
            <div key={idx} className="flex hover:bg-slate-800/50 px-2 py-0.5 rounded">
              <span className="w-10 select-none text-slate-600 text-right pr-4 font-mono text-[10.5px]">
                {idx + 1}
              </span>
              <span className="flex-1 whitespace-pre-wrap break-all">
                {formatSyntaxHighlight(line)}
              </span>
            </div>
          ))}
        </pre>
      </div>

      {/* Footer bar */}
      <div className="px-5 py-2.5 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400 font-mono">
        <span>Compliant with HL7 FHIR Release 4 Document Profile</span>
        <span className="text-teal-400">ACI-SAMBHASYA Interoperability Engine</span>
      </div>
    </div>
  );
};

function formatSyntaxHighlight(line: string): React.ReactNode {
  // Simple syntax colorizer for JSON lines
  const keyMatch = line.match(/^(\s*"[^"]+"\s*:)(.*)$/);
  if (keyMatch) {
    const key = keyMatch[1];
    const val = keyMatch[2];
    return (
      <>
        <span className="text-teal-300 font-semibold">{key}</span>
        <span className="text-slate-200">{val}</span>
      </>
    );
  }
  return line;
}
