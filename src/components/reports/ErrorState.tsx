import React from 'react';
import { AlertCircle, RotateCcw, ArrowLeft } from 'lucide-react';
import { Button } from '../ui/Button';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
  onBack?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  message = 'Unable to generate the report.',
  onRetry,
  onBack,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-rose-200/80 p-10 text-center shadow-2xs space-y-4 max-w-lg mx-auto">
      <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-100">
        <AlertCircle className="w-6 h-6" />
      </div>
      <div>
        <h3 className="text-base font-bold text-slate-900">{message}</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
          The clinical export engine was unable to serialize this document. Please check your network connection or try again.
        </p>
      </div>

      <div className="flex items-center justify-center gap-3 pt-2">
        {onBack && (
          <Button
            variant="outline"
            size="sm"
            onClick={onBack}
            className="rounded-xl font-semibold"
            leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}
          >
            Back to Report
          </Button>
        )}
        {onRetry && (
          <Button
            variant="clinical-teal"
            size="sm"
            onClick={onRetry}
            className="rounded-xl font-semibold shadow-2xs"
            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
          >
            Retry
          </Button>
        )}
      </div>
    </div>
  );
};
