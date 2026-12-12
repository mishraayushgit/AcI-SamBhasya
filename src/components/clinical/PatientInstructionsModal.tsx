import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Send, X, Check } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface PatientInstructionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  patientName: string;
  chiefComplaint: string;
  planSummary: string;
  onSent?: (language: 'en' | 'hi', message: string) => void;
}

function buildInstructionDraft(
  language: 'en' | 'hi',
  patientName: string,
  chiefComplaint: string,
  planSummary: string
): string {
  const firstName = patientName.split(' ')[0] || 'Patient';
  const cleanPlan = planSummary
    .split('\n')
    .filter((line) => line.trim() && !line.trim().startsWith('ASSESSMENT:'))
    .slice(0, 5)
    .join('\n')
    .trim();

  if (language === 'hi') {
    return `नमस्ते ${firstName},

आज की जांच (${chiefComplaint.slice(0, 90)}${chiefComplaint.length > 90 ? '...' : ''}) के आधार पर आपकी देखभाल योजना:
• निर्धारित दवाइयां समय पर और भोजन के बाद लें।
• पर्याप्त पानी पिएं और नियमित नींद लें।
• स्क्रीन से आंखों को आराम दें और लक्षणों का रिकॉर्ड रखें।
• अचानक तेज सिरदर्द, बुखार या कमजोरी होने पर तुरंत संपर्क करें।
• 4 सप्ताह में फॉलो-अप विजिट के लिए आएं।`;
  }

  return `Hello ${firstName},

Here is a plain-language summary of your care plan from today's visit:
• Take your prescribed medicines as directed (do not exceed the daily limit).
• Stay well hydrated, maintain regular sleep hours, and reduce bright screen glare.
• Keep a short symptom log until your next check-in.
• Seek urgent care right away if you develop a sudden severe headache, fever, or weakness.
${cleanPlan ? `\nPlan notes:\n${cleanPlan}` : ''}
• Follow up in clinic in 4 weeks.`;
}

export const PatientInstructionsModal: React.FC<PatientInstructionsModalProps> = ({
  isOpen,
  onClose,
  patientName,
  chiefComplaint,
  planSummary,
  onSent,
}) => {
  const [language, setLanguage] = useState<'en' | 'hi'>('en');
  const [message, setMessage] = useState<string>(() =>
    buildInstructionDraft('en', patientName, chiefComplaint, planSummary)
  );
  const [isListening, setIsListening] = useState(false);
  const [sentDone, setSentDone] = useState(false);
  const [micHint, setMicHint] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (!isOpen) return;
    setSentDone(false);
    setMicHint(null);
    setMessage(buildInstructionDraft(language, patientName, chiefComplaint, planSummary));
  }, [isOpen, patientName, chiefComplaint, planSummary]);

  useEffect(() => {
    if (!isOpen) return;
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEscape);
    return () => {
      window.removeEventListener('keydown', onEscape);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleLanguageChange = (nextLang: 'en' | 'hi') => {
    setLanguage(nextLang);
    setMessage(buildInstructionDraft(nextLang, patientName, chiefComplaint, planSummary));
  };

  const handleToggleDictation = () => {
    if (isListening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      setIsListening(false);
      return;
    }

    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRec) {
      setMicHint('Voice dictation is unavailable in this browser; please type directly.');
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
      recognition.interimResults = false;
      recognition.continuous = false;

      recognition.onresult = (event: any) => {
        const spoken = event.results?.[0]?.[0]?.transcript || '';
        if (spoken.trim()) {
          setMessage((prev) => (prev.trim() ? `${prev.trim()}\n• ${spoken.trim()}` : spoken.trim()));
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
        setMicHint('Microphone dictation stopped. You can continue editing manually.');
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      setMicHint(null);
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setMicHint('Could not start voice dictation.');
    }
  };

  const handleSend = () => {
    if (!message.trim()) return;
    setSentDone(true);
    onSent?.(language, message);
    setTimeout(() => {
      onClose();
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/35 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-[540px] bg-white border border-[#E3E6EA] rounded-[6px] overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[#E3E6EA] flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#1B2430]">
              Patient instructions
            </h2>
            <p className="text-[11px] text-[#5B6673] mt-0.5">
              Plain-language summary for {patientName}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Language selector */}
            <div className="flex border border-[#E3E6EA] rounded-[4px] overflow-hidden text-xs">
              <button
                type="button"
                onClick={() => handleLanguageChange('en')}
                className={cn(
                  'px-2.5 py-1 cursor-pointer transition-colors',
                  language === 'en'
                    ? 'bg-[#0B5E6B] text-white font-medium'
                    : 'bg-white text-[#5B6673] hover:bg-[#F6F7F9]'
                )}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => handleLanguageChange('hi')}
                className={cn(
                  'px-2.5 py-1 border-l border-[#E3E6EA] cursor-pointer transition-colors',
                  language === 'hi'
                    ? 'bg-[#0B5E6B] text-white font-medium'
                    : 'bg-white text-[#5B6673] hover:bg-[#F6F7F9]'
                )}
              >
                Hindi
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close patient instructions"
              className="p-1 text-[#5B6673] hover:text-[#1B2430] rounded-[4px] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-3">
          <div className="relative">
            <textarea
              rows={9}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full p-3 pr-11 text-[13px] text-[#1B2430] bg-white border border-[#E3E6EA] rounded-[4px] focus:outline-none focus:border-[#0B5E6B] leading-relaxed resize-y"
              placeholder="Write plain-language patient instructions..."
            />
            <button
              type="button"
              onClick={handleToggleDictation}
              title={isListening ? 'Stop dictation' : 'Dictate instructions'}
              className={cn(
                'absolute right-2.5 bottom-3 p-2 border rounded-[4px] cursor-pointer transition-colors',
                isListening
                  ? 'border-[#B42318] bg-[#FEF3F2] text-[#B42318]'
                  : 'border-[#E3E6EA] bg-white text-[#5B6673] hover:text-[#0B5E6B] hover:border-[#0B5E6B]'
              )}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
          </div>

          {micHint && (
            <p className="text-[11px] text-[#B54708]">{micHint}</p>
          )}

          {sentDone && (
            <div className="flex items-center gap-1.5 text-xs text-[#027A48] font-medium">
              <span className="w-2 h-2 rounded-full bg-[#027A48]" />
              Instructions sent to {patientName}.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[#E3E6EA] flex items-center justify-end gap-2 bg-white">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-medium text-[#1B2430] bg-white border border-[#E3E6EA] hover:bg-[#F6F7F9] rounded-[4px] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSend}
            disabled={!message.trim() || sentDone}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-[#0B5E6B] hover:bg-[#084953] disabled:opacity-50 rounded-[4px] cursor-pointer inline-flex items-center gap-1.5"
          >
            {sentDone ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Sent</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
