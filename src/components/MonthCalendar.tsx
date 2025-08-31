import React, { useState, useCallback, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CalendarTile } from './CalendarTile';
import { Task, TaskSelection } from './TaskPlanner';
import { Button } from './ui/button';

interface MonthCalendarProps {
  currentDate: Date;
  tasks: Task[];
  onTaskSelection: (selection: TaskSelection | null) => void;
  onMoveTask: (taskId: string, newStartDate: Date) => void;
  onResizeTask: (taskId: string, newStartDate: Date, newEndDate: Date) => void;
  onEditTask: (task: Task) => void;
}

export function MonthCalendar({ 
  currentDate, 
  tasks, 
  onTaskSelection, 
  onMoveTask, 
  onResizeTask, 
  onEditTask 
}: MonthCalendarProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<Date | null>(null);
  const [dragEnd, setDragEnd] = useState<Date | null>(null);
  const [viewDate, setViewDate] = useState(currentDate);

  const monthData = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay()); // Start from Sunday
    
    const endDate = new Date(lastDay);
    endDate.setDate(endDate.getDate() + (6 - lastDay.getDay())); // End on Saturday
    
    const days = [];
    const current = new Date(startDate);
    
    while (current <= endDate) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    
    return {
      monthName: firstDay.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      days,
      currentMonth: month
    };
  }, [viewDate]);

  const getTasksForDate = useCallback((date: Date) => {
    return tasks.filter(task => {
      const dateTime = date.getTime();
      const startTime = new Date(task.startDate.getFullYear(), task.startDate.getMonth(), task.startDate.getDate()).getTime();
      const endTime = new Date(task.endDate.getFullYear(), task.endDate.getMonth(), task.endDate.getDate()).getTime();
      return dateTime >= startTime && dateTime <= endTime;
    });
  }, [tasks]);

  const handleMouseDown = useCallback((date: Date) => {
    setIsDragging(true);
    setDragStart(date);
    setDragEnd(date);
  }, []);

  const handleMouseEnter = useCallback((date: Date) => {
    if (isDragging && dragStart) {
      setDragEnd(date);
    }
  }, [isDragging, dragStart]);

  const handleMouseUp = useCallback(() => {
    if (isDragging && dragStart && dragEnd) {
      const start = dragStart < dragEnd ? dragStart : dragEnd;
      const end = dragStart < dragEnd ? dragEnd : dragStart;
      
      onTaskSelection({
        startDate: start,
        endDate: end
      });
    }
    
    setIsDragging(false);
    setDragStart(null);
    setDragEnd(null);
  }, [isDragging, dragStart, dragEnd, onTaskSelection]);

  const isDateInSelection = useCallback((date: Date) => {
    if (!isDragging || !dragStart || !dragEnd) return false;
    
    const start = dragStart < dragEnd ? dragStart : dragEnd;
    const end = dragStart < dragEnd ? dragEnd : dragStart;
    const dateTime = date.getTime();
    
    return dateTime >= start.getTime() && dateTime <= end.getTime();
  }, [isDragging, dragStart, dragEnd]);

  const getDayHeaders = () => {
    return ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  };

  const weeks = useMemo(() => {
    const weeksArray = [];
    for (let i = 0; i < monthData.days.length; i += 7) {
      weeksArray.push(monthData.days.slice(i, i + 7));
    }
    return weeksArray;
  }, [monthData.days]);

  const navigateMonth = useCallback((direction: 'prev' | 'next') => {
    setViewDate(prevDate => {
      const newDate = new Date(prevDate);
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1);
      } else {
        newDate.setMonth(newDate.getMonth() + 1);
      }
      return newDate;
    });
  }, []);

  const goToToday = useCallback(() => {
    setViewDate(new Date());
  }, []);

  return (
    <div className="flex-1 p-6 bg-background">
      <div className="mb-6 flex items-center justify-between">
        <h1>{monthData.monthName}</h1>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={goToToday}
            className="text-sm"
          >
            Today
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => navigateMonth('prev')}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => navigateMonth('next')}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
      
      {/* Day Headers */}
      <div className="grid grid-cols-7 mb-2">
        {getDayHeaders().map((day) => (
          <div key={day} className="p-2 text-muted-foreground text-center">
            {day}
          </div>
        ))}
      </div>
      
      {/* Calendar Grid */}
      <div className="calendar-grid border border-border rounded-lg overflow-hidden">
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className="grid grid-cols-7">
            {week.map((date, dayIndex) => (
              <CalendarTile
                key={date.toISOString()}
                date={date}
                tasks={getTasksForDate(date)}
                isCurrentMonth={date.getMonth() === monthData.currentMonth}
                isSelected={isDateInSelection(date)}
                isDragging={isDragging}
                onMouseDown={handleMouseDown}
                onMouseEnter={handleMouseEnter}
                onMouseUp={handleMouseUp}
                onMoveTask={onMoveTask}
                onResizeTask={onResizeTask}
                onEditTask={onEditTask}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}