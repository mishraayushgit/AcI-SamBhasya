import React from 'react';
import { AlertCircle, MicOff, WifiOff, RefreshCw } from 'lucide-react';
import { cn } from '../../utils/cn';
import { Button } from './Button';

export type ClinicalErrorType =
  | 'api_failure'
  | 'websocket_error'
  | 'mic_permission_denied'
  | 'processing_failed'
  | 'generic';

export interface ErrorStateProps {
  type?: ClinicalErrorType;
  title?: string;
  message?: string;
  onRetry?: () => void;
  actionText?: string;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  type = 'generic',
  title,
  message,
  onRetry,
  actionText = 'Retry Request',
  className,
}) => {
  const config = {
    api_failure: {
      defaultTitle: 'Unable to reach backend clinical service',
      defaultMessage:
        'The connection to the FastAPI clinical service at process.env.NEXT_PUBLIC_API_URL could not be established. Ensure the local service is running on port 8000.',
      icon: AlertCircle,
    },
    websocket_error: {
      defaultTitle: 'Deepgram streaming disconnected',
      defaultMessage:
        'The real-time transcription WebSocket stream (/api/transcribe/stream) encountered a connection interruption.',
      icon: WifiOff,
    },
    mic_permission_denied: {
      defaultTitle: 'Microphone access denied',
      defaultMessage:
        'Browser audio permission is required to stream clinical dialogue to Deepgram Nova-3 Medical. Please grant microphone access in browser settings.',
      icon: MicOff,
    },
    processing_failed: {
      defaultTitle: 'M1–M12 pipeline encountered an issue',
      defaultMessage:
        'Clinical entity extraction or SOAP generation was halted. No clinical data was altered.',
      icon: AlertCircle,
    },
    generic: {
      defaultTitle: 'Clinical workstation notice',
      defaultMessage: 'An unexpected error occurred while handling this operation.',
      icon: AlertCircle,
    },
  }[type];

  const IconComponent = config.icon;
  const displayTitle = title || config.defaultTitle;
  const displayMessage = message || config.defaultMessage;

  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center text-center p-8 bg-white border border-rose-200/80 rounded-lg min-h-[220px]',
        className
      )}
    >
      <div className="w-9 h-9 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 mb-3">
        <IconComponent className="w-5 h-5" />
      </div>
      <h3 className="text-sm font-semibold text-slate-900 tracking-tight">{displayTitle}</h3>
      <p className="text-xs text-slate-600 max-w-md mt-1.5 leading-relaxed">{displayMessage}</p>

      {onRetry && (
        <div className="mt-4">
          <Button
            size="sm"
            variant="outline"
            onClick={onRetry}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            {actionText}
          </Button>
        </div>
      )}
    </div>
  );
};
