import { format, isToday, isTomorrow } from 'date-fns';
import { cn } from '@/lib/utils';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

interface DateSelectorProps {
  dates: Date[];
  selectedDate: Date | null;
  availableDates?: string[];
  onSelectDate: (date: Date) => void;
}

export function DateSelector({ dates, selectedDate, availableDates, onSelectDate }: DateSelectorProps) {
  const formatDayLabel = (date: Date) => {
    if (isToday(date)) return 'Today';
    if (isTomorrow(date)) return 'Tomorrow';
    return format(date, 'EEE');
  };

  const isDateAvailable = (date: Date) => {
    if (!availableDates) return true;
    return availableDates.includes(format(date, 'yyyy-MM-dd'));
  };

  return (
    <ScrollArea className="w-full whitespace-nowrap">
      <div className="flex gap-2 pb-3">
        {dates.map((date) => {
          const dateStr = format(date, 'yyyy-MM-dd');
          const isSelected = selectedDate && format(selectedDate, 'yyyy-MM-dd') === dateStr;
          const available = isDateAvailable(date);
          
          return (
            <button
              key={dateStr}
              onClick={() => available && onSelectDate(date)}
              disabled={!available}
              className={cn(
                'flex flex-col items-center justify-center min-w-[70px] px-3 py-2 rounded-lg border-2 transition-all',
                isSelected
                  ? 'border-primary bg-primary text-primary-foreground'
                  : available
                  ? 'border-border bg-secondary hover:border-primary/50 hover:bg-secondary/80'
                  : 'border-border/50 bg-muted/30 text-muted-foreground cursor-not-allowed opacity-50'
              )}
            >
              <span className="text-xs font-medium uppercase">
                {formatDayLabel(date)}
              </span>
              <span className={cn(
                'text-lg font-bold',
                isSelected ? 'text-primary-foreground' : available ? 'text-foreground' : 'text-muted-foreground'
              )}>
                {format(date, 'd')}
              </span>
              <span className={cn(
                'text-xs',
                isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground'
              )}>
                {format(date, 'MMM')}
              </span>
            </button>
          );
        })}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
