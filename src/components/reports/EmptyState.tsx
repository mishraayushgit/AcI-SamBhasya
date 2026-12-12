import React from 'react';
import { FileText, ArrowRight } from 'lucide-react';
import { Button } from '../ui/Button';
import { useRouter } from '../../context/RouterContext';

interface EmptyStateProps {
  onClearFilters?: () => void;
  isFiltered?: boolean;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ onClearFilters, isFiltered = false }) => {
  const { navigate } = useRouter();

  if (isFiltered) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/90 p-12 text-center shadow-2xs space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
          <FileText className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-800">No matching clinical reports</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            No clinical documentation matched your active filter or search criteria.
          </p>
        </div>
        {onClearFilters && (
          <Button
            variant="outline"
            size="sm"
            onClick={onClearFilters}
            className="rounded-xl font-semibold mt-2"
          >
            Clear Filters
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-12 text-center shadow-2xs space-y-4">
      <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
        <FileText className="w-6 h-6" />
      </div>
      <div>
        <h3 className="text-base font-bold text-slate-800">No clinical reports available.</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
          Completed and validated encounters will appear here.
        </p>
      </div>
      <Button
        variant="clinical-teal"
        size="sm"
        onClick={() => navigate('/app/consultations')}
        className="rounded-xl font-semibold shadow-2xs"
        rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
      >
        View Encounters
      </Button>
    </div>
  );
};
