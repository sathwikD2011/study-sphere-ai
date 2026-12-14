import React from 'react';
import { EDUCATION_BOARDS } from '../data/verifiedSyllabi';
import type { EducationBoard } from '../types/studySphere';

interface BoardSelectProps {
  value: EducationBoard;
  onChange: (board: EducationBoard) => void;
  className?: string;
  ariaLabel?: string;
}

const GROUPS = [
  'Andhra Pradesh & Telangana',
  'National & International',
  'Indian State Boards',
] as const;

export const BoardSelect: React.FC<BoardSelectProps> = ({
  value,
  onChange,
  className = 'w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm',
  ariaLabel = 'Education Board',
}) => {
  return (
    <select
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value as EducationBoard)}
      className={className}
    >
      {GROUPS.map((groupName) => (
        <optgroup key={groupName} label={groupName}>
          {EDUCATION_BOARDS.filter((b) => b.group === groupName).map((b) => (
            <option key={b.id} value={b.id}>
              {b.label}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  );
};
