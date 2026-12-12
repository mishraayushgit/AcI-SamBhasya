import React from 'react';
import { PageHeader } from '../../components/shell/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import {
  HelpCircle,
  BookOpen,
  MessageSquare,
  FileCheck,
  ShieldAlert,
  Server,
  Mail,
  ExternalLink,
} from 'lucide-react';

export const HelpPlaceholderView: React.FC = () => {
  return (
    <div className="space-y-6 max-w-5xl">
      <PageHeader
        title="Help & Clinical Support"
        subtitle="Operational documentation, Deepgram Nova-3 Medical diagnostics, and clinical protocol assistance"
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="w-9 h-9 rounded bg-teal-50 border border-teal-200/70 flex items-center justify-center text-teal-800 mb-3">
            <BookOpen className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">Clinical Workflow Manual</h3>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Guidance for ambient microphone placement, speaker diarization conventions, and the M11 validation protocol.
          </p>
          <div className="mt-4 pt-3 border-t border-slate-100">
            <span className="text-xs font-semibold text-teal-800 hover:text-teal-900 cursor-pointer inline-flex items-center gap-1">
              Read Clinical Docs <ExternalLink className="w-3 h-3" />
            </span>
          </div>
        </Card>

        <Card className="p-5">
          <div className="w-9 h-9 rounded bg-blue-50 border border-blue-200/70 flex items-center justify-center text-blue-800 mb-3">
            <FileCheck className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">M1–M12 Pipeline Architecture</h3>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Technical specifications for entity recognition, temporal timelines, SOAP reasoning, and HL7 FHIR R4 generation.
          </p>
          <div className="mt-4 pt-3 border-t border-slate-100">
            <span className="text-xs font-semibold text-teal-800 hover:text-teal-900 cursor-pointer inline-flex items-center gap-1">
              View Specification <ExternalLink className="w-3 h-3" />
            </span>
          </div>
        </Card>

        <Card className="p-5">
          <div className="w-9 h-9 rounded bg-emerald-50 border border-emerald-200/70 flex items-center justify-center text-emerald-800 mb-3">
            <Server className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">Hardware & ASR Streaming</h3>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Microphone calibration, 16kHz audio sample rates, and WebSocket streaming troubleshooting.
          </p>
          <div className="mt-4 pt-3 border-t border-slate-100">
            <span className="text-xs font-semibold text-teal-800 hover:text-teal-900 cursor-pointer inline-flex items-center gap-1">
              ASR Diagnostics <ExternalLink className="w-3 h-3" />
            </span>
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Hospital Informaticist & Engineering Support</h3>
            <p className="text-xs text-slate-500 mt-1">
              For integration inquiries, EHR FHIR endpoint configuration, or urgent clinical IT tickets.
            </p>
          </div>
          <Button
            variant="clinical-teal"
            size="sm"
            leftIcon={<Mail className="w-3.5 h-3.5" />}
          >
            Contact Clinical Informatics
          </Button>
        </div>
      </Card>
    </div>
  );
};
