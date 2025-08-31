import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useDrag } from 'react-dnd';
import { Task, TaskCategory } from './TaskPlanner';

interface TaskBarProps {
  task: Task;
  startDate: Date;
  onEditTask: (task: Task) => void;
  onResizeTask: (taskId: string, newStartDate: Date, newEndDate: Date) => void;
  zIndex: number;
}

export function TaskBar({ task, startDate, onEditTask, onResizeTask, zIndex }: TaskBarProps) {
  const [isResizing, setIsResizing] = useState(false);
  const [resizeEdge, setResizeEdge] = useState<'left' | 'right' | null>(null);
  const [originalBounds, setOriginalBounds] = useState<{ startDate: Date; endDate: Date } | null>(null);
  const [previewBounds, setPreviewBounds] = useState<{ startDate: Date; endDate: Date } | null>(null);
  const taskBarRef = useRef<HTMLDivElement>(null);

  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'task',
    item: { taskId: task.id },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging()
    }),
    canDrag: () => !isResizing
  }), [task.id, isResizing]);

  const getDurationInDays = useCallback(() => {
    return Math.ceil((task.endDate.getTime() - task.startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  }, [task.startDate, task.endDate]);

  const getCategoryColor = (category: TaskCategory) => {
    switch (category) {
      case 'To Do':
        return 'bg-chart-1';
      case 'In Progress':
        return 'bg-chart-4';
      case 'Review':
        return 'bg-chart-3';
      case 'Completed':
        return 'bg-chart-2';
      default:
        return 'bg-muted-foreground';
    }
  };

  const handleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isDragging && !isResizing) {
      onEditTask(task);
    }
  }, [task, onEditTask, isDragging, isResizing]);

  const getDateFromPosition = useCallback((clientX: number, clientY: number, calendarElement: HTMLElement) => {
    const rect = calendarElement.getBoundingClientRect();
    const relativeX = clientX - rect.left;
    const relativeY = clientY - rect.top;
    
    // Get all calendar tile elements
    const calendarTiles = calendarElement.querySelectorAll('.calendar-tile');
    
    // Find the calendar tile at this position
    for (const tile of calendarTiles) {
      const tileRect = tile.getBoundingClientRect();
      const tileRelativeRect = {
        left: tileRect.left - rect.left,
        right: tileRect.right - rect.left,
        top: tileRect.top - rect.top,
        bottom: tileRect.bottom - rect.top
      };
      
      if (relativeX >= tileRelativeRect.left && relativeX <= tileRelativeRect.right &&
          relativeY >= tileRelativeRect.top && relativeY <= tileRelativeRect.bottom) {
        const dateAttr = tile.getAttribute('data-date');
        if (dateAttr) {
          return new Date(dateAttr);
        }
      }
    }
    
    // Fallback to grid-based calculation
    const cellWidth = rect.width / 7; // 7 days per week
    const cellHeight = rect.height / Math.ceil(calendarTiles.length / 7); // Approximate row height
    const dayIndex = Math.floor(relativeX / cellWidth);
    const weekIndex = Math.floor(relativeY / cellHeight);
    
    // Get the first day of the calendar
    const firstDayOfCalendar = new Date(startDate);
    firstDayOfCalendar.setDate(startDate.getDate() - startDate.getDay());
    
    const targetDate = new Date(firstDayOfCalendar);
    targetDate.setDate(firstDayOfCalendar.getDate() + (weekIndex * 7) + dayIndex);
    
    return targetDate;
  }, [startDate]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isResizing || !resizeEdge || !originalBounds) return;

    // Find the calendar container
    const calendarGrid = document.querySelector('.calendar-grid') as HTMLElement;
    if (!calendarGrid) return;

    const newDate = getDateFromPosition(e.clientX, e.clientY, calendarGrid);
    
    let newStartDate = originalBounds.startDate;
    let newEndDate = originalBounds.endDate;

    if (resizeEdge === 'left') {
      newStartDate = newDate;
      // Ensure start date doesn't go past end date
      if (newStartDate > originalBounds.endDate) {
        newStartDate = originalBounds.endDate;
      }
    } else if (resizeEdge === 'right') {
      newEndDate = newDate;
      // Ensure end date doesn't go before start date
      if (newEndDate < originalBounds.startDate) {
        newEndDate = originalBounds.startDate;
      }
    }

    setPreviewBounds({ startDate: newStartDate, endDate: newEndDate });
  }, [isResizing, resizeEdge, originalBounds, getDateFromPosition]);

  const handleMouseUp = useCallback(() => {
    if (isResizing && previewBounds && originalBounds) {
      // Only call onResizeTask if the dates actually changed
      if (previewBounds.startDate.getTime() !== originalBounds.startDate.getTime() ||
          previewBounds.endDate.getTime() !== originalBounds.endDate.getTime()) {
        onResizeTask(task.id, previewBounds.startDate, previewBounds.endDate);
      }
    }
    
    setIsResizing(false);
    setResizeEdge(null);
    setOriginalBounds(null);
    setPreviewBounds(null);
  }, [isResizing, previewBounds, originalBounds, onResizeTask, task.id]);

  const handleResizeStart = useCallback((e: React.MouseEvent, edge: 'left' | 'right') => {
    e.stopPropagation();
    e.preventDefault();
    
    setIsResizing(true);
    setResizeEdge(edge);
    setOriginalBounds({ startDate: task.startDate, endDate: task.endDate });
    setPreviewBounds({ startDate: task.startDate, endDate: task.endDate });
  }, [task]);

  // Add global mouse event listeners for resize operations
  useEffect(() => {
    if (isResizing) {
      // Add resize class to body to prevent text selection
      document.body.classList.add('task-resizing');
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        document.body.classList.remove('task-resizing');
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isResizing, handleMouseMove, handleMouseUp]);

  // Use preview bounds during resize for live feedback
  const currentBounds = previewBounds || { startDate: task.startDate, endDate: task.endDate };
  const durationDays = Math.ceil((currentBounds.endDate.getTime() - currentBounds.startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  const width = `calc(${durationDays * 100}% + ${(durationDays - 1) * 1}px)`; // Account for borders

  return (
    <div
      className="relative"
      style={{ zIndex }}
    >
      <div
        ref={(node) => {
          drag(node);
          taskBarRef.current = node;
        }}
        className={`
          task-bar relative group rounded px-2 py-1 text-white select-none
          ${getCategoryColor(task.category)}
          ${isDragging ? 'opacity-50' : ''}
          ${isResizing ? 'opacity-75 shadow-lg' : 'hover:shadow-md'}
          ${isResizing ? 'cursor-ew-resize' : 'cursor-move'}
          transition-all duration-150
        `}
        style={{ width }}
        onClick={handleClick}
      >
        {/* Task Name */}
        <div className="truncate pointer-events-none">
          {task.name}
        </div>

        {/* Left Resize Handle */}
        <div
          className={`
            absolute left-0 top-0 w-2 h-full cursor-ew-resize
            ${isResizing && resizeEdge === 'left' ? 'bg-white/40' : 'opacity-0 group-hover:opacity-100 hover:bg-white/20'}
            transition-all duration-150
          `}
          onMouseDown={(e) => handleResizeStart(e, 'left')}
          title="Drag to adjust start date"
        />
        
        {/* Right Resize Handle */}
        <div
          className={`
            absolute right-0 top-0 w-2 h-full cursor-ew-resize
            ${isResizing && resizeEdge === 'right' ? 'bg-white/40' : 'opacity-0 group-hover:opacity-100 hover:bg-white/20'}
            transition-all duration-150
          `}
          onMouseDown={(e) => handleResizeStart(e, 'right')}
          title="Drag to adjust end date"
        />

        {/* Visual feedback for resize operation */}
        {isResizing && (
          <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-popover text-popover-foreground px-2 py-1 rounded text-xs whitespace-nowrap shadow-md border">
            {currentBounds.startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {currentBounds.endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </div>
        )}
      </div>
    </div>
  );
}