import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import {
  RotateCcw,
  ArrowUpDown,
} from 'lucide-react';
import { cn } from '../../utils/cn';

// ==========================================
// MOCK DATA WITH REALISTIC CLINICAL VALUES
// ==========================================

// TODO: GET /dashboard/charts/activity?range=7d
export const MOCK_DOCTOR_WEEKLY_ACTIVITY = [
  { date: 'Mon', consultations: 6, signed: 6 },
  { date: 'Tue', consultations: 9, signed: 8 },
  { date: 'Wed', consultations: 7, signed: 7 },
  { date: 'Thu', consultations: 11, signed: 10 },
  { date: 'Fri', consultations: 10, signed: 9 },
  { date: 'Sat', consultations: 8, signed: 5 }, // Today
  { date: 'Sun', consultations: 0, signed: 0 },
];

// TODO: GET /dashboard/charts/turnaround?range=7d & 30d
export const MOCK_TURNAROUND_7D = [
  { date: 'Mon', avgMinutes: 2.4 },
  { date: 'Tue', avgMinutes: 2.1 },
  { date: 'Wed', avgMinutes: 1.9 },
  { date: 'Thu', avgMinutes: 2.2 },
  { date: 'Fri', avgMinutes: 1.8 },
  { date: 'Sat', avgMinutes: 1.6 },
  { date: 'Sun', avgMinutes: 1.5 },
];

export const MOCK_TURNAROUND_30D = [
  { date: 'Wk 1', avgMinutes: 3.2 },
  { date: 'Wk 2', avgMinutes: 2.6 },
  { date: 'Wk 3', avgMinutes: 2.1 },
  { date: 'Wk 4', avgMinutes: 1.8 },
];

// TODO: GET /admin/reports/usage?range=30d&group_by=day|department|doctor
export const MOCK_ADMIN_USAGE_DAY = [
  { time: '08:00', consultations: 4, audioStreamed: 4, signed: 3 },
  { time: '10:00', consultations: 12, audioStreamed: 11, signed: 9 },
  { time: '12:00', consultations: 18, audioStreamed: 17, signed: 14 },
  { time: '14:00', consultations: 14, audioStreamed: 14, signed: 11 },
  { time: '16:00', consultations: 8, audioStreamed: 8, signed: 6 },
  { time: '18:00', consultations: 3, audioStreamed: 3, signed: 2 },
];

export const MOCK_ADMIN_USAGE_WEEK = [
  { time: 'Mon', consultations: 38, audioStreamed: 37, signed: 35 },
  { time: 'Tue', consultations: 44, audioStreamed: 43, signed: 40 },
  { time: 'Wed', consultations: 41, audioStreamed: 40, signed: 39 },
  { time: 'Thu', consultations: 52, audioStreamed: 50, signed: 47 },
  { time: 'Fri', consultations: 48, audioStreamed: 46, signed: 43 },
  { time: 'Sat', consultations: 34, audioStreamed: 32, signed: 26 },
  { time: 'Sun', consultations: 12, audioStreamed: 12, signed: 11 },
];

export const MOCK_ADMIN_USAGE_MONTH = [
  { time: 'Wk 1', consultations: 172, audioStreamed: 168, signed: 160 },
  { time: 'Wk 2', consultations: 185, audioStreamed: 180, signed: 175 },
  { time: 'Wk 3', consultations: 194, audioStreamed: 190, signed: 182 },
  { time: 'Wk 4', consultations: 189, audioStreamed: 185, signed: 180 },
];

export const MOCK_DEPARTMENT_USAGE = [
  { department: 'Neurology', consultations: 142 },
  { department: 'Cardiology', consultations: 118 },
  { department: 'Internal med', consultations: 98 },
  { department: 'Radiology', consultations: 84 },
  { department: 'Orthopedics', consultations: 62 },
  { department: 'Pulmonology', consultations: 53 },
];

export const MOCK_DOCTOR_VOLUME = [
  { doctor: 'Dr. G. Mishra', notes: 48 },
  { doctor: 'Dr. E. Howard', notes: 41 },
  { doctor: 'Dr. P. Nair', notes: 36 },
  { doctor: 'Dr. R. Chen', notes: 29 },
  { doctor: 'Dr. A. Sen', notes: 24 },
  { doctor: 'Dr. K. Patel', notes: 19 },
];

// TODO: GET /admin/reports/pending-aging
export const MOCK_PENDING_AGING = [
  { dept: 'Neurology', lt4h: 3, h4to24: 1, gt24h: 1 },
  { dept: 'Cardiology', lt4h: 4, h4to24: 2, gt24h: 0 },
  { dept: 'Internal med', lt4h: 2, h4to24: 1, gt24h: 0 },
  { dept: 'Pulmonology', lt4h: 1, h4to24: 0, gt24h: 0 },
];

// TODO: GET /admin/reports/code-acceptance
export const MOCK_CODE_ACCEPTANCE = [
  { name: 'Accepted as-is', value: 78, color: '#0B5E6B' }, // Accent
  { name: 'Clinician edited', value: 16, color: '#B54708' }, // Warning
  { name: 'Rejected', value: 6, color: '#B42318' }, // Critical
];

// Admin SLA Line Turnaround in Hours
export const MOCK_ADMIN_SLA_TURNAROUND = [
  { day: 'Mon', avgHours: 3.2 },
  { day: 'Tue', avgHours: 4.8 },
  { day: 'Wed', avgHours: 2.9 },
  { day: 'Thu', avgHours: 5.4 },
  { day: 'Fri', avgHours: 6.8 },
  { day: 'Sat', avgHours: 8.5 },
  { day: 'Sun', avgHours: 2.1 },
];

// ==========================================
// REUSABLE STATE COMPONENTS (Clean flat grey)
// ==========================================

export const ChartSkeletonLoader: React.FC<{ height?: number }> = ({ height = 220 }) => (
  <div
    style={{ height }}
    className="w-full bg-[#F6F7F9] rounded-[6px] border border-[#E3E6EA] p-4 flex flex-col justify-between"
    aria-hidden="true"
  >
    <div className="flex justify-between items-center">
      <div className="h-3 bg-[#E3E6EA] rounded-[2px] w-1/4" />
      <div className="h-3 bg-[#E3E6EA] rounded-[2px] w-1/6" />
    </div>
    <div className="h-24 bg-[#E3E6EA]/60 rounded-[4px]" />
    <div className="h-2.5 bg-[#E3E6EA] rounded-[2px] w-1/3" />
  </div>
);

export const ChartEmptyState: React.FC<{ message?: string }> = ({
  message = 'No data available yet.',
}) => (
  <div className="h-44 rounded-[6px] bg-[#F6F7F9] border border-[#E3E6EA] p-6 flex flex-col items-center justify-center text-center space-y-1">
    <span className="text-xs font-medium text-[#1B2430]">{message}</span>
    <span className="text-[11px] text-[#5B6673]">Data will update automatically as encounters complete.</span>
  </div>
);

export const ChartErrorState: React.FC<{ onRetry: () => void }> = ({ onRetry }) => (
  <div className="h-44 rounded-[6px] bg-white border border-[#E3E6EA] p-6 flex flex-col items-center justify-center text-center space-y-2.5">
    <span className="text-xs font-semibold text-[#B42318]">Failed to load analytics metrics</span>
    <button
      type="button"
      onClick={onRetry}
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[4px] bg-white border border-[#E3E6EA] text-[#1B2430] text-xs font-medium hover:bg-[#F6F7F9] transition-colors cursor-pointer"
    >
      <RotateCcw className="w-3 h-3 text-[#5B6673]" />
      <span>Retry</span>
    </button>
  </div>
);

// Clean Clinical Tooltip (Minimal white surface, 1px border)
const ClinicalTooltip: React.FC<any> = ({ active, payload, label, unit = '' }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white text-[#1B2430] rounded-[4px] px-3 py-2 text-xs border border-[#E3E6EA] shadow-none font-sans z-50">
        <p className="font-semibold text-[#1B2430] border-b border-[#E3E6EA] pb-1 mb-1">{label}</p>
        {payload.map((item: any, idx: number) => (
          <div key={idx} className="flex items-center justify-between gap-4 text-[11px] py-0.5">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color || item.fill }} />
              <span className="text-[#5B6673]">{item.name}:</span>
            </span>
            <span className="font-semibold text-[#1B2430] tabular-nums">
              {item.value} {unit}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

// ==========================================
// 1. DOCTOR DASHBOARD CHARTS SECTION
// ==========================================

export const DoctorChartsSection: React.FC = () => {
  const [turnaroundRange, setTurnaroundRange] = useState<'7d' | '30d'>('7d');
  const [hasError, setHasError] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const turnaroundData = turnaroundRange === '7d' ? MOCK_TURNAROUND_7D : MOCK_TURNAROUND_30D;

  const handleRetry = () => {
    setIsLoading(true);
    setHasError(false);
    setTimeout(() => setIsLoading(false), 400);
  };

  if (hasError) return <ChartErrorState onRetry={handleRetry} />;
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartSkeletonLoader height={240} />
        <ChartSkeletonLoader height={240} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Chart 1: Weekly Activity (Grouped Bar Chart) */}
        <div className="bg-white rounded-[6px] border border-[#E3E6EA] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-[13px] font-semibold text-[#1B2430]">
                Weekly activity
              </h4>
              <p className="text-[11px] text-[#5B6673]">Consultations vs signed notes (last 7 days)</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#0B5E6B]" />
                <span className="text-[#5B6673]">Consultations</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#5B6673]" />
                <span className="text-[#5B6673]">Signed notes</span>
              </span>
            </div>
          </div>

          {/* Accessible Table for Screen Readers */}
          <table className="sr-only">
            <caption>Weekly consultations and signed notes</caption>
            <thead>
              <tr>
                <th scope="col">Day</th>
                <th scope="col">Consultations</th>
                <th scope="col">Signed notes</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_DOCTOR_WEEKLY_ACTIVITY.map((d) => (
                <tr key={d.date}>
                  <td>{d.date}</td>
                  <td>{d.consultations}</td>
                  <td>{d.signed}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="h-56 w-full pt-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={MOCK_DOCTOR_WEEKLY_ACTIVITY}
                margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E3E6EA" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#5B6673' }} axisLine={{ stroke: '#E3E6EA' }} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#5B6673' }} axisLine={false} tickLine={false} />
                <Tooltip content={<ClinicalTooltip unit="encounters" />} />
                <Bar dataKey="consultations" name="Consultations" fill="#0B5E6B" radius={[2, 2, 0, 0]} barSize={12} />
                <Bar dataKey="signed" name="Signed notes" fill="#5B6673" radius={[2, 2, 0, 0]} barSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Note Turnaround Time (Line Chart with Toggle) */}
        <div className="bg-white rounded-[6px] border border-[#E3E6EA] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-[13px] font-semibold text-[#1B2430]">
                Note turnaround
              </h4>
              <p className="text-[11px] text-[#5B6673]">Average minutes from consultation end to signature</p>
            </div>

            {/* 7d / 30d Toggle */}
            <div className="flex items-center bg-[#F6F7F9] border border-[#E3E6EA] rounded-[4px] p-0.5 text-[11px] font-medium">
              <button
                type="button"
                onClick={() => setTurnaroundRange('7d')}
                className={cn(
                  'px-2 py-0.5 rounded-[2px] transition-colors cursor-pointer',
                  turnaroundRange === '7d' ? 'bg-white text-[#1B2430] font-semibold' : 'text-[#5B6673]'
                )}
              >
                7d
              </button>
              <button
                type="button"
                onClick={() => setTurnaroundRange('30d')}
                className={cn(
                  'px-2 py-0.5 rounded-[2px] transition-colors cursor-pointer',
                  turnaroundRange === '30d' ? 'bg-white text-[#1B2430] font-semibold' : 'text-[#5B6673]'
                )}
              >
                30d
              </button>
            </div>
          </div>

          <div className="h-56 w-full pt-1">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={turnaroundData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E3E6EA" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#5B6673' }} axisLine={{ stroke: '#E3E6EA' }} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#5B6673' }} domain={[0, 4]} axisLine={false} tickLine={false} />
                <Tooltip content={<ClinicalTooltip unit="min" />} />
                <ReferenceLine
                  y={2.0}
                  stroke="#B54708"
                  strokeDasharray="4 4"
                  label={{ value: '2.0m target', position: 'top', fill: '#B54708', fontSize: 10 }}
                />
                <Line
                  type="monotone"
                  dataKey="avgMinutes"
                  name="Avg turnaround"
                  stroke="#0B5E6B"
                  strokeWidth={2}
                  dot={{ r: 2.5, fill: '#0B5E6B' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 2. ADMIN DASHBOARD CHARTS SECTION
// ==========================================

export const AdminChartsSection: React.FC = () => {
  const [usageInterval, setUsageInterval] = useState<'day' | 'week' | 'month'>('week');
  const [doctorSortOrder, setDoctorSortOrder] = useState<'desc' | 'asc'>('desc');
  const [hasError, setHasError] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const usageData =
    usageInterval === 'day'
      ? MOCK_ADMIN_USAGE_DAY
      : usageInterval === 'week'
      ? MOCK_ADMIN_USAGE_WEEK
      : MOCK_ADMIN_USAGE_MONTH;

  const sortedDoctors = [...MOCK_DOCTOR_VOLUME].sort((a, b) =>
    doctorSortOrder === 'desc' ? b.notes - a.notes : a.notes - b.notes
  );

  const handleRetry = () => {
    setIsLoading(true);
    setHasError(false);
    setTimeout(() => setIsLoading(false), 400);
  };

  if (hasError) return <ChartErrorState onRetry={handleRetry} />;
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ChartSkeletonLoader height={240} />
        <ChartSkeletonLoader height={240} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Row 1: Usage Over Time (Line Chart) + Code Acceptance Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chart 1: Usage Over Time */}
        <div className="lg:col-span-8 bg-white rounded-[6px] border border-[#E3E6EA] p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h4 className="text-[13px] font-semibold text-[#1B2430]">
                Usage over time
              </h4>
              <p className="text-[11px] text-[#5B6673]">Total consultations and signed notes across hospital</p>
            </div>

            <div className="flex items-center bg-[#F6F7F9] border border-[#E3E6EA] rounded-[4px] p-0.5 text-[11px] font-medium">
              <button
                type="button"
                onClick={() => setUsageInterval('day')}
                className={cn(
                  'px-2 py-0.5 rounded-[2px] transition-colors cursor-pointer',
                  usageInterval === 'day' ? 'bg-white text-[#1B2430] font-semibold' : 'text-[#5B6673]'
                )}
              >
                Day
              </button>
              <button
                type="button"
                onClick={() => setUsageInterval('week')}
                className={cn(
                  'px-2 py-0.5 rounded-[2px] transition-colors cursor-pointer',
                  usageInterval === 'week' ? 'bg-white text-[#1B2430] font-semibold' : 'text-[#5B6673]'
                )}
              >
                Week
              </button>
              <button
                type="button"
                onClick={() => setUsageInterval('month')}
                className={cn(
                  'px-2 py-0.5 rounded-[2px] transition-colors cursor-pointer',
                  usageInterval === 'month' ? 'bg-white text-[#1B2430] font-semibold' : 'text-[#5B6673]'
                )}
              >
                Month
              </button>
            </div>
          </div>

          <div className="h-56 w-full pt-1">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={usageData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E3E6EA" vertical={false} />
                <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#5B6673' }} axisLine={{ stroke: '#E3E6EA' }} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#5B6673' }} axisLine={false} tickLine={false} />
                <Tooltip content={<ClinicalTooltip unit="encounters" />} />
                <Line type="monotone" dataKey="consultations" name="Consultations" stroke="#0B5E6B" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="signed" name="Signed notes" stroke="#5B6673" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Code Acceptance Rate (Donut Chart) */}
        <div className="lg:col-span-4 bg-white rounded-[6px] border border-[#E3E6EA] p-4 space-y-3">
          <div>
            <h4 className="text-[13px] font-semibold text-[#1B2430]">
              Code acceptance rate
            </h4>
            <p className="text-[11px] text-[#5B6673]">ICD-10 / CPT clinical acceptance</p>
          </div>

          <div className="h-44 w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={MOCK_CODE_ACCEPTANCE}
                  innerRadius={46}
                  outerRadius={68}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {MOCK_CODE_ACCEPTANCE.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<ClinicalTooltip unit="%" />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[18px] font-semibold text-[#1B2430] tabular-nums">78%</span>
              <span className="text-[10px] text-[#5B6673]">Accepted</span>
            </div>
          </div>

          <div className="space-y-1 text-xs">
            {MOCK_CODE_ACCEPTANCE.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-[#5B6673]">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                  <span>{item.name}:</span>
                </span>
                <span className="font-medium text-[#1B2430] tabular-nums">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2: Department-wise Usage (Horizontal Bar) & Doctor-wise Notes (Sortable Bar) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Horizontal Department Bar */}
        <div className="bg-white rounded-[6px] border border-[#E3E6EA] p-4 space-y-3">
          <div>
            <h4 className="text-[13px] font-semibold text-[#1B2430]">
              Department-wise usage
            </h4>
            <p className="text-[11px] text-[#5B6673]">Total encounters processed per clinical department</p>
          </div>

          <div className="h-56 w-full pt-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={MOCK_DEPARTMENT_USAGE}
                margin={{ top: 5, right: 15, left: 35, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E3E6EA" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#5B6673' }} axisLine={{ stroke: '#E3E6EA' }} tickLine={false} />
                <YAxis dataKey="department" type="category" tick={{ fontSize: 11, fill: '#1B2430' }} axisLine={false} tickLine={false} />
                <Tooltip content={<ClinicalTooltip unit="consults" />} />
                <Bar dataKey="consultations" fill="#0B5E6B" radius={[0, 2, 2, 0]} barSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sortable Doctor Notes */}
        <div className="bg-white rounded-[6px] border border-[#E3E6EA] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-[13px] font-semibold text-[#1B2430]">
                Doctor-wise notes
              </h4>
              <p className="text-[11px] text-[#5B6673]">Signed notes per physician</p>
            </div>

            <button
              type="button"
              onClick={() => setDoctorSortOrder(doctorSortOrder === 'desc' ? 'asc' : 'desc')}
              className="flex items-center gap-1 px-2 py-1 rounded-[4px] bg-white border border-[#E3E6EA] text-[#5B6673] hover:text-[#1B2430] text-[11px] font-medium transition-colors cursor-pointer"
            >
              <ArrowUpDown className="w-3 h-3 text-[#5B6673]" />
              <span>{doctorSortOrder === 'desc' ? 'High → Low' : 'Low → High'}</span>
            </button>
          </div>

          <div className="h-56 w-full pt-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sortedDoctors} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E3E6EA" vertical={false} />
                <XAxis dataKey="doctor" tick={{ fontSize: 10, fill: '#5B6673' }} axisLine={{ stroke: '#E3E6EA' }} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#5B6673' }} axisLine={false} tickLine={false} />
                <Tooltip content={<ClinicalTooltip unit="notes" />} />
                <Bar dataKey="notes" fill="#0B5E6B" radius={[2, 2, 0, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 3: Sign-Off Turnaround with 24h Target Line & Pending Aging Stacked Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* SLA Turnaround Line */}
        <div className="bg-white rounded-[6px] border border-[#E3E6EA] p-4 space-y-3">
          <div>
            <h4 className="text-[13px] font-semibold text-[#1B2430]">
              Sign-off turnaround
            </h4>
            <p className="text-[11px] text-[#5B6673]">Average hours to digital seal vs 24h limit</p>
          </div>

          <div className="h-56 w-full pt-1">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MOCK_ADMIN_SLA_TURNAROUND} margin={{ top: 10, right: 15, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E3E6EA" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#5B6673' }} axisLine={{ stroke: '#E3E6EA' }} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#5B6673' }} domain={[0, 26]} axisLine={false} tickLine={false} />
                <Tooltip content={<ClinicalTooltip unit="hours" />} />
                <ReferenceLine
                  y={24}
                  stroke="#B42318"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  label={{ value: '24h limit', position: 'top', fill: '#B42318', fontSize: 10 }}
                />
                <Line type="monotone" dataKey="avgHours" name="Avg hours" stroke="#0B5E6B" strokeWidth={2} dot={{ r: 2.5, fill: '#0B5E6B' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Stacked Bar for Pending Aging */}
        <div className="bg-white rounded-[6px] border border-[#E3E6EA] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-[13px] font-semibold text-[#1B2430]">
                Pending aging
              </h4>
              <p className="text-[11px] text-[#5B6673]">Unsigned notes by elapsed wait time</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#0B5E6B]" />
                <span className="text-[#5B6673]">&lt; 4h</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#B54708]" />
                <span className="text-[#5B6673]">4–24h</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#B42318]" />
                <span className="text-[#B42318] font-semibold">&gt; 24h</span>
              </span>
            </div>
          </div>

          <div className="h-56 w-full pt-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MOCK_PENDING_AGING} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E3E6EA" vertical={false} />
                <XAxis dataKey="dept" tick={{ fontSize: 10, fill: '#5B6673' }} axisLine={{ stroke: '#E3E6EA' }} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#5B6673' }} axisLine={false} tickLine={false} />
                <Tooltip content={<ClinicalTooltip unit="notes" />} />
                <Bar dataKey="lt4h" name="< 4h" stackId="a" fill="#0B5E6B" />
                <Bar dataKey="h4to24" name="4–24h" stackId="a" fill="#B54708" />
                <Bar dataKey="gt24h" name="> 24h" stackId="a" fill="#B42318" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
