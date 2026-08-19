import React from 'react';
import { clsx } from 'clsx';

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  const getStyle = (s: string) => {
    switch (s.toUpperCase()) {
      case 'AVAILABLE':
      case 'COMPLETED':
      case 'PAID':
      case 'APPROVED':
      case 'SETTLED':
      case 'DISCHARGED':
      case 'ACTIVE':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'SCHEDULED':
      case 'CONFIRMED':
      case 'CHECKED_IN':
      case 'IN_TRIAGE':
      case 'WAITING':
      case 'REQUESTED':
      case 'SUBMITTED':
      case 'PENDING':
        return 'bg-sky-100 text-sky-800 border-sky-300';
      case 'OCCUPIED':
      case 'IN_CONSULTATION':
      case 'UNDER_TREATMENT':
      case 'PROCESSING':
      case 'PARTIALLY_PAID':
      case 'PARTIALLY_DISPENSED':
      case 'HIGH':
      case 'MEDIUM':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'CANCELLED':
      case 'NO_SHOW':
      case 'REJECTED':
      case 'EXPIRED':
      case 'CRITICAL':
      case 'STAT':
      case 'LOW_STOCK':
        return 'bg-rose-100 text-rose-800 border-rose-300';
      case 'CLEANING':
      case 'RESERVED':
      case 'MAINTENANCE':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-300';
    }
  };

  return (
    <span
      className={clsx(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border',
        getStyle(status),
        className
      )}
    >
      {status.replace(/_/g, ' ')}
    </span>
  );
};
