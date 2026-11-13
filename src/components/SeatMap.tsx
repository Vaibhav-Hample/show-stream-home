import { useState, useMemo } from 'react';
import { cn } from '@/lib/utils';

interface SeatMapProps {
  totalSeats: number;
  availableSeats: number;
  maxSelectable: number;
  selectedSeats: string[];
  onSeatSelect: (seats: string[]) => void;
}

interface Seat {
  id: string;
  row: string;
  number: number;
  isAvailable: boolean;
}

const ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J', 'K'];
const SEATS_PER_ROW = 12;

export function SeatMap({ 
  totalSeats, 
  availableSeats, 
  maxSelectable, 
  selectedSeats, 
  onSeatSelect 
}: SeatMapProps) {
  // Generate seats with some randomly filled (based on available count)
  const seats = useMemo(() => {
    const allSeats: Seat[] = [];
    const totalSeatCount = ROWS.length * SEATS_PER_ROW;
    const filledCount = totalSeatCount - Math.min(availableSeats, totalSeatCount);
    
    // Create a set of filled seat indices (deterministic based on availableSeats)
    const filledIndices = new Set<number>();
    // Use a simple algorithm to distribute filled seats
    const step = Math.max(1, Math.floor(totalSeatCount / (filledCount + 1)));
    let filled = 0;
    for (let i = 0; filled < filledCount && i < totalSeatCount; i++) {
      // Fill seats in a pattern that looks natural
      if ((i + 1) % step === 0 || (i > totalSeatCount - filledCount && filled < filledCount)) {
        filledIndices.add(i);
        filled++;
      }
    }

    let seatIndex = 0;
    ROWS.forEach((row) => {
      for (let num = 1; num <= SEATS_PER_ROW; num++) {
        allSeats.push({
          id: `${row}${num}`,
          row,
          number: num,
          isAvailable: !filledIndices.has(seatIndex),
        });
        seatIndex++;
      }
    });

    return allSeats;
  }, [availableSeats]);

  const handleSeatClick = (seat: Seat) => {
    if (!seat.isAvailable) return;

    const seatId = seat.id;
    const isSelected = selectedSeats.includes(seatId);

    if (isSelected) {
      onSeatSelect(selectedSeats.filter((s) => s !== seatId));
    } else if (selectedSeats.length < maxSelectable) {
      onSeatSelect([...selectedSeats, seatId]);
    }
  };

  const groupedSeats = useMemo(() => {
    const grouped: Record<string, Seat[]> = {};
    seats.forEach((seat) => {
      if (!grouped[seat.row]) grouped[seat.row] = [];
      grouped[seat.row].push(seat);
    });
    return grouped;
  }, [seats]);

  return (
    <div className="space-y-4">
      {/* Screen */}
      <div className="relative mb-8">
        <div className="w-full h-2 bg-gradient-to-r from-transparent via-primary to-transparent rounded-full" />
        <div className="absolute inset-x-0 -bottom-1 h-8 bg-gradient-to-b from-primary/20 to-transparent rounded-b-[100%]" />
        <p className="text-center text-xs text-muted-foreground mt-4">SCREEN</p>
      </div>

      {/* Seat Grid */}
      <div className="space-y-2 overflow-x-auto pb-2">
        {ROWS.map((row) => (
          <div key={row} className="flex items-center gap-1 justify-center min-w-fit">
            <span className="w-4 sm:w-6 text-xs text-muted-foreground font-medium">{row}</span>
            <div className="flex gap-0.5 sm:gap-1">
              {/* Left section */}
              {groupedSeats[row]?.slice(0, 3).map((seat) => (
                <SeatButton
                  key={seat.id}
                  seat={seat}
                  isSelected={selectedSeats.includes(seat.id)}
                  onClick={() => handleSeatClick(seat)}
                  disabled={!seat.isAvailable}
                />
              ))}
              {/* Gap for aisle */}
              <div className="w-2 sm:w-4" />
              {/* Center section */}
              {groupedSeats[row]?.slice(3, 9).map((seat) => (
                <SeatButton
                  key={seat.id}
                  seat={seat}
                  isSelected={selectedSeats.includes(seat.id)}
                  onClick={() => handleSeatClick(seat)}
                  disabled={!seat.isAvailable}
                />
              ))}
              {/* Gap for aisle */}
              <div className="w-2 sm:w-4" />
              {/* Right section */}
              {groupedSeats[row]?.slice(9).map((seat) => (
                <SeatButton
                  key={seat.id}
                  seat={seat}
                  isSelected={selectedSeats.includes(seat.id)}
                  onClick={() => handleSeatClick(seat)}
                  disabled={!seat.isAvailable}
                />
              ))}
            </div>
            <span className="w-4 sm:w-6 text-xs text-muted-foreground font-medium text-right">{row}</span>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 pt-4 border-t border-border sm:gap-6">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded border-2 border-green-500 bg-transparent" />
          <span className="text-xs text-muted-foreground">Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-primary border-2 border-primary" />
          <span className="text-xs text-muted-foreground">Selected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-muted border-2 border-muted" />
          <span className="text-xs text-muted-foreground">Filled</span>
        </div>
      </div>

      {/* Selection Info */}
      <div className="text-center text-sm">
        <span className="text-muted-foreground">
          Selected: <span className="text-foreground font-medium">{selectedSeats.length}</span> / {maxSelectable} seats
        </span>
        {selectedSeats.length > 0 && (
          <p className="text-primary font-medium mt-1">
            Seats: {selectedSeats.sort().join(', ')}
          </p>
        )}
      </div>
    </div>
  );
}

interface SeatButtonProps {
  seat: Seat;
  isSelected: boolean;
  onClick: () => void;
  disabled: boolean;
}

function SeatButton({ seat, isSelected, onClick, disabled }: SeatButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'w-5 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 rounded text-[10px] sm:text-xs font-medium transition-all duration-150',
        'flex items-center justify-center',
        disabled && 'bg-muted border-2 border-muted text-muted-foreground cursor-not-allowed',
        !disabled && !isSelected && 'border-2 border-green-500 text-green-500 hover:bg-green-500/20 cursor-pointer',
        isSelected && 'bg-primary border-2 border-primary text-primary-foreground'
      )}
      title={disabled ? 'Seat unavailable' : seat.id}
    >
      {seat.number}
    </button>
  );
}
