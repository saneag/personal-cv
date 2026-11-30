'use client';
import { useState } from 'react';
import { CalendarIcon } from 'lucide-react';
import { formatMonth, monthLabel, parseMonth } from '@/lib/month';
import { Button } from './ui/button';
import { Calendar } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';

export function MonthPicker({
  id,
  value,
  onChange,
  emptyLabel,
  clearLabel,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  emptyLabel: string;
  clearLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const selected = parseMonth(value);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button id={id} variant="secondary" className="w-full justify-start font-normal">
          <CalendarIcon size={14} />
          {monthLabel(value, 'en', emptyLabel)}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected ?? new Date()}
          captionLayout="dropdown"
          startMonth={new Date(1990, 0)}
          endMonth={new Date(new Date().getFullYear() + 1, 11)}
          onSelect={(date) => {
            if (!date) return;
            onChange(formatMonth(date));
            setOpen(false);
          }}
        />
        {clearLabel && (
          <div className="border-t p-2">
            <Button
              variant={value ? 'ghost' : 'secondary'}
              size="sm"
              className="w-full"
              aria-pressed={!value}
              onClick={() => {
                onChange('');
                setOpen(false);
              }}
            >
              {clearLabel}
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
