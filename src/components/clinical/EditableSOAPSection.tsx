import React, { useState } from 'react';
import {
  Copy,
  Check,
  Edit3,
  Sparkles,
  UserCheck,
  Save,
  RotateCcw,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { cn } from '../../utils/cn';

export interface EditableSOAPSectionProps {
  sectionKey: 'S' | 'O' | 'A' | 'P';
  title: string;
  subtitle: string;
  initialContent: string;
  isAiGenerated?: boolean;
  onSaveContent?: (newText: string) => void;
  className?: string;
}

export const EditableSOAPSection: React.FC<EditableSOAPSectionProps> = ({
  sectionKey,
  title,
  subtitle,
  initialContent,
  isAiGenerated = true,
  onSaveContent,
  className,
}) => {
  const [content, setContent] = useState<string>(initialContent);
  const [draftContent, setDraftContent] = useState<string>(initialContent);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isEditedByClinician, setIsEditedByClinician] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [isExpanded, setIsExpanded] = useState<boolean>(true);

  // Section left border accent styling
  const sectionColors = {
    S: 'border-l-blue-600',
    O: 'border-l-emerald-600',
    A: 'border-l-indigo-600',
    P: 'border-l-teal-600',
  };

  const sectionPills = {
    S: 'bg-blue-100 text-blue-800',
    O: 'bg-emerald-100 text-emerald-800',
    A: 'bg-indigo-100 text-indigo-800',
    P: 'bg-teal-100 text-teal-800',
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      // Fallback
    }
  };

  const handleSave = () => {
    setContent(draftContent);
    setIsEditing(false);
    if (draftContent !== initialContent) {
      setIsEditedByClinician(true);
    }
    onSaveContent?.(draftContent);
  };

  const handleCancel = () => {
    setDraftContent(content);
    setIsEditing(false);
  };

  const handleResetToAi = () => {
    setDraftContent(initialContent);
    setContent(initialContent);
    setIsEditedByClinician(false);
    setIsEditing(false);
    onSaveContent?.(initialContent);
  };

  return (
    <section
      className={cn(
        'bg-white rounded-2xl border border-slate-200/90 border-l-4 shadow-2xs overflow-hidden transition-all',
        sectionColors[sectionKey],
        className
      )}
    >
      {/* ─────────────────────────────────────────────────────────────
          SECTION HEADER
          - Section Monogram (S / O / A / P)
          - Title & Subtitle
          - AI-GENERATED vs EDITED BY CLINICIAN Indicator
          - Action buttons: Copy, Edit
         ───────────────────────────────────────────────────────────── */}
      <div className="p-4 sm:px-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/40">
        <div className="flex items-center gap-3">
          <span
            className={cn(
              'w-8 h-8 rounded-xl font-bold font-mono text-sm flex items-center justify-center shrink-0 shadow-2xs',
              sectionPills[sectionKey]
            )}
          >
            {sectionKey}
          </span>
          <div>
            <div className="flex items-center gap-2.5">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                {title}
              </h3>
              {/* AI GENERATED vs EDITED BY CLINICIAN badge */}
              {isEditedByClinician ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-800 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full font-mono uppercase">
                  <UserCheck className="w-3 h-3 text-blue-600" />
                  <span>EDITED BY CLINICIAN</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 bg-slate-100 border border-slate-200/80 px-2 py-0.5 rounded-full font-mono uppercase">
                  <Sparkles className="w-3 h-3 text-blue-600" />
                  <span>AI GENERATED</span>
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 font-medium mt-0.5">{subtitle}</p>
          </div>
        </div>

        {/* Header Action Tools */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          {/* Copy Button */}
          <Button
            size="sm"
            variant="outline"
            onClick={handleCopy}
            leftIcon={
              copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />
            }
            className="rounded-xl border-slate-200 text-slate-600 hover:text-slate-900 text-xs font-semibold px-3 py-1.5"
          >
            {copied ? 'Copied' : 'Copy'}
          </Button>

          {/* Edit / Editing Button */}
          {!isEditing ? (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setDraftContent(content);
                setIsEditing(true);
              }}
              leftIcon={<Edit3 className="w-3.5 h-3.5 text-blue-600" />}
              className="rounded-xl border-slate-200 text-slate-700 hover:text-blue-600 text-xs font-semibold px-3 py-1.5"
            >
              Edit Section
            </Button>
          ) : (
            <div className="flex items-center gap-1.5">
              <Button
                size="sm"
                variant="outline"
                onClick={handleCancel}
                className="rounded-xl text-slate-600 text-xs font-semibold px-3 py-1.5"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSave}
                leftIcon={<Save className="w-3.5 h-3.5" />}
                className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold px-3.5 py-1.5 shadow-2xs"
              >
                Save Edits
              </Button>
            </div>
          )}

          {/* Revert to AI Draft (if edited) */}
          {isEditedByClinician && !isEditing && (
            <button
              type="button"
              onClick={handleResetToAi}
              title="Reset to AI synthesized draft"
              className="text-xs text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Accordion Expand/Collapse */}
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition-colors ml-1"
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          SECTION BODY: CLEAN EDITABLE CONTENT AREA
         ───────────────────────────────────────────────────────────── */}
      {isExpanded && (
        <div className="p-5 sm:p-6 text-sm text-slate-800 leading-relaxed font-sans">
          {isEditing ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span>Markdown & free-text clinical notation supported</span>
                <span className="text-blue-600 font-medium">Modifying clinical record...</span>
              </div>
              <textarea
                value={draftContent}
                onChange={(e) => setDraftContent(e.target.value)}
                rows={10}
                className="w-full text-sm font-sans p-4 rounded-xl border border-blue-400 bg-blue-50/15 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 leading-relaxed"
                placeholder="Enter or modify clinical observations..."
              />
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-slate-500 italic">
                  Note: Modifications will lock as "EDITED BY CLINICIAN" for audit integrity.
                </span>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline" onClick={handleCancel}>
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleSave}
                    className="bg-blue-600 text-white font-bold rounded-lg px-4"
                  >
                    Save Changes
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="whitespace-pre-line text-slate-800 space-y-2 leading-relaxed selection:bg-teal-100">
              {content}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
