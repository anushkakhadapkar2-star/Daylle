import React from 'react';
import { TaskStatus } from '../types';

export interface StatusMeta {
  value: TaskStatus;
  label: string;
  dotColor: string;
  pillClass: string;
  icon: string;
  iconColor: string;
}

export const TASK_STATUS_OPTIONS: StatusMeta[] = [
  {
    value: 'pending',
    label: 'Start',
    dotColor: '#D4A017',
    pillClass: 'bg-[#F4D77D] text-[#3B2E05] border border-[#E5C14F] shadow-sm',
    icon: 'play_circle',
    iconColor: 'text-[#B58500]',
  },
  {
    value: 'in_progress',
    label: 'On Going',
    dotColor: '#7B5AA6',
    pillClass: 'bg-[#DDD0F0] text-[#2F1D4A] border border-[#C6B2E3] shadow-sm',
    icon: 'pending',
    iconColor: 'text-[#6A4896]',
  },
  {
    value: 'completed',
    label: 'Complete',
    dotColor: '#2E7D4F',
    pillClass: 'bg-[#B9D8BE] text-[#173624] border border-[#9DC6A4] shadow-sm',
    icon: 'check_circle',
    iconColor: 'text-[#2E7D4F]',
  },
];

export function getTaskStatusMeta(status: TaskStatus): StatusMeta {
  if (status === 'completed') return TASK_STATUS_OPTIONS[2];
  if (status === 'in_progress' || status === 'almost_done') return TASK_STATUS_OPTIONS[1];
  return TASK_STATUS_OPTIONS[0];
}

interface TaskStatusPickerProps {
  status: TaskStatus;
  onChange: (next: TaskStatus) => void;
  compact?: boolean;
  align?: 'left' | 'right';
}

export const TaskStatusPicker: React.FC<TaskStatusPickerProps> = ({
  status,
  onChange,
  compact = false,
}) => {
  const current = getTaskStatusMeta(status);

  return (
    <div
      role="radiogroup"
      aria-label="Task status"
      onClick={(e) => e.stopPropagation()}
      className={`inline-flex items-center rounded-full bg-surface-card border border-outline-subtle shrink-0 ${
        compact ? 'p-0.5 gap-0.5' : 'p-1 gap-1'
      }`}
    >
      {TASK_STATUS_OPTIONS.map((opt) => {
        const active = current.value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={(e) => {
              e.stopPropagation();
              onChange(opt.value);
            }}
            className={`inline-flex items-center gap-1 rounded-full font-label whitespace-nowrap transition-all duration-150 ${
              compact ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-1 text-xs'
            } ${
              active
                ? `${opt.pillClass} font-semibold`
                : 'border border-transparent text-on-surface-muted hover:bg-surface-subtle hover:text-on-surface'
            }`}
          >
            {active && (
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: opt.dotColor }}
              />
            )}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
};
