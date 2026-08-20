import React from 'react';
import { 
  AlertCircle, 
  CheckCircle2, 
  Info, 
  Loader2, 
  AlertTriangle,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export function Button({ 
  children, 
  variant = 'primary', 
  size = 'md',
  className = '', 
  loading = false,
  disabled = false,
  ...props 
}) {
  const sizes = {
    sm: 'h-8 px-3 text-xs',
    md: 'h-10 px-4 text-sm',
    lg: 'h-11 px-5 text-sm',
  };

  const variants = {
    primary: 'bg-[#123B6D] text-white hover:bg-[#0E2E55] active:bg-[#0B2748] shadow-xs border border-transparent',
    secondary: 'bg-white text-[#344054] hover:bg-[#F9FAFB] active:bg-[#F2F4F7] border border-[#D0D5DD] shadow-xs',
    teal: 'bg-[#0F766E] text-white hover:bg-[#115E59] active:bg-[#134E48] shadow-xs border border-transparent',
    outline: 'bg-transparent text-[#123B6D] hover:bg-[#EAF2FB] active:bg-[#D7E6F7] border border-[#123B6D]',
    ghost: 'bg-transparent text-[#344054] hover:bg-[#F2F4F7] active:bg-[#E4E7EC] border-transparent shadow-none',
    danger: 'bg-[#DC2626] text-white hover:bg-[#B91C1C] active:bg-[#991B1B] shadow-xs border border-transparent',
    success: 'bg-[#15803D] text-white hover:bg-[#166534] active:bg-[#14532D] shadow-xs border border-transparent',
  };

  return (
    <button 
      className={`inline-flex items-center justify-center gap-2 font-semibold rounded-md transition-all duration-150 select-none disabled:opacity-60 disabled:cursor-not-allowed ${sizes[size] || sizes.md} ${variants[variant] || variants.primary} ${className}`} 
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin text-current shrink-0" />}
      {children}
    </button>
  );
}

export function Field({ label, children, hint, error, required = false, className = '' }) {
  return (
    <label className={`block mb-4 text-left ${className}`}>
      {label && (
        <span className="flex items-center justify-between text-xs font-semibold text-[#344054] mb-1.5">
          <span>
            {label}
            {required && <span className="text-[#DC2626] ml-1 font-bold">*</span>}
          </span>
        </span>
      )}
      {children}
      {hint && !error && (
        <span className="flex items-center gap-1.5 text-xs text-[#667085] mt-1.5">
          <Info className="w-3.5 h-3.5 shrink-0 text-[#98A2B3]" />
          <span>{hint}</span>
        </span>
      )}
      {error && (
        <span className="flex items-center gap-1.5 text-xs font-medium text-[#DC2626] mt-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </span>
      )}
    </label>
  );
}

export const inputClass =
  'w-full h-10 rounded-md border border-[#D0D5DD] bg-white px-3.5 py-2 text-sm text-[#172033] placeholder:text-[#98A2B3] focus:border-[#123B6D] focus:ring-2 focus:ring-[#123B6D]/15 focus:outline-none transition-colors shadow-xs disabled:bg-[#F8FAFC] disabled:text-[#94A3B8] disabled:cursor-not-allowed';

export function Card({ children, className = '', hover = false }) {
  return (
    <div 
      className={`bg-white border border-[#E4E7EC] rounded-lg p-6 shadow-xs ${
        hover ? 'hover:border-[#D0D5DD] hover:shadow-sm transition-all duration-150' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function Alert({ type = 'error', children, className = '' }) {
  if (!children) return null;

  const config = {
    error: {
      style: 'bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]',
      icon: <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
    },
    success: {
      style: 'bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]',
      icon: <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
    },
    info: {
      style: 'bg-[#EFF6FF] text-[#1E40AF] border border-[#BFDBFE]',
      icon: <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
    },
    warning: {
      style: 'bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A]',
      icon: <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
    }
  };

  const current = config[type] || config.error;

  return (
    <div className={`rounded-md p-3.5 text-xs sm:text-sm mb-4 flex items-start gap-3 ${current.style} ${className}`}>
      {current.icon}
      <div className="flex-1 leading-relaxed font-normal">{children}</div>
    </div>
  );
}

export function StageBadge({ status }) {
  const map = {
    in_progress: { 
      label: 'In Progress', 
      cls: 'bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE]',
      dot: 'bg-[#2563EB]'
    },
    waiting_review: { 
      label: 'Under Review', 
      cls: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
      dot: 'bg-[#B45309]'
    },
    approved: { 
      label: 'Approved', 
      cls: 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]',
      dot: 'bg-[#15803D]'
    },
    rejected: { 
      label: 'Rejected', 
      cls: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]',
      dot: 'bg-[#DC2626]'
    },
    disbursed: { 
      label: 'Disbursed', 
      cls: 'bg-[#E6F7F5] text-[#0F766E] border-[#B2EBE4]',
      dot: 'bg-[#0F766E]'
    },
  };

  const s = map[status] || map.in_progress;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${s.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

export function MetricCard({ title, value, subtitle, icon: Icon }) {
  return (
    <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 shadow-xs">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-[#667085]">{title}</span>
        {Icon && (
          <div className="w-8 h-8 rounded-md bg-[#F0F5FA] text-[#123B6D] flex items-center justify-center">
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>
      <div className="text-2xl font-bold text-[#172033] tabular mb-1">{value}</div>
      {subtitle && <p className="text-xs text-[#667085]">{subtitle}</p>}
    </div>
  );
}

export function SkeletonLoader({ rows = 3, className = '' }) {
  return (
    <div className={`space-y-3 animate-pulse ${className}`}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-4 bg-[#E4E7EC] rounded-md" style={{ width: `${80 - i * 15}%` }} />
      ))}
    </div>
  );
}

export function PageHeader({ title, description, badge, actions }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-[#E4E7EC]">
      <div>
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-xl sm:text-2xl font-bold text-[#172033] tracking-tight">{title}</h1>
          {badge}
        </div>
        {description && <p className="text-xs sm:text-sm text-[#667085]">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  );
}

export function Pagination({ currentPage, totalItems, pageSize = 10, onPageChange, label = 'records' }) {
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  if (totalItems <= 0) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, '...', totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
      }
    }
    return pages;
  };

  return (
    <div className="px-5 py-3.5 bg-white border-t border-[#E4E7EC] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
      <div className="text-[#667085]">
        Showing <span className="font-semibold text-[#172033]">{startItem}</span> to{' '}
        <span className="font-semibold text-[#172033]">{endItem}</span> of{' '}
        <span className="font-semibold text-[#172033]">{totalItems}</span> {label}
      </div>

      <div className="flex items-center gap-1.5">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="p-1.5 rounded-md border border-[#D0D5DD] bg-white text-[#344054] hover:bg-[#F9FAFB] disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-xs"
          title="Previous page"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1">
          {getPageNumbers().map((p, idx) =>
            p === '...' ? (
              <span key={`ellipsis-${idx}`} className="px-2 py-1 text-[#98A2B3] select-none">
                …
              </span>
            ) : (
              <button
                key={p}
                onClick={() => onPageChange(p)}
                className={`min-w-[32px] h-8 px-2 rounded-md font-semibold text-xs transition-colors ${
                  currentPage === p
                    ? 'bg-[#123B6D] text-white shadow-xs'
                    : 'text-[#344054] hover:bg-[#F2F4F7] border border-transparent'
                }`}
              >
                {p}
              </button>
            )
          )}
        </div>

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="p-1.5 rounded-md border border-[#D0D5DD] bg-white text-[#344054] hover:bg-[#F9FAFB] disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-xs"
          title="Next page"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

