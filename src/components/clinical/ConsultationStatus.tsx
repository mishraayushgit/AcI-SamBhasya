import React from 'react';
import { StatusBadge, ClinicalSemanticStatus } from '../ui/StatusBadge';
import { Encounter } from '../../types/clinical';

export interface ConsultationStatusProps {
  status: Encounter['status'];
  className?: string;
}

export const ConsultationStatus: React.FC<ConsultationStatusProps> = ({ status, className }) => {
  const map: Record<Encounter['status'], { semantic: ClinicalSemanticStatus; label: string }> = {
    scheduled: { semantic: 'idle', label: 'Scheduled' },
    in_progress: { semantic: 'active', label: 'Consult In Progress' },
    transcribing: { semantic: 'active', label: 'Live Transcribing (Nova-3)' },
    processing: { semantic: 'active', label: 'Pipeline Processing (M1–M12)' },
    ready_for_review: { semantic: 'review_required', label: 'SOAP Review Required' },
    validated: { semantic: 'verified', label: 'Clinician Verified' },
    exported: { semantic: 'verified', label: 'Exported to EHR' },
  };

  const item = map[status] || { semantic: 'idle', label: status };

  return (
    <StatusBadge
      status={item.semantic}
      label={item.label}
      pulse={status === 'transcribing' || status === 'processing'}
      className={className}
    />
  );
};
