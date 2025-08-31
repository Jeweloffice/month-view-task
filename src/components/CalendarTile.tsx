import React, { useCallback } from 'react';
import { useDrop } from 'react-dnd';
import { TaskBar } from './TaskBar';
import { Task } from './TaskPlanner';

interface CalendarTileProps {
  date: Date;
  tasks: Task[];
  isCurrentMonth: boolean;
  isSelected: boolean;
  isDragging: boolean;
  onMouseDown: (date: Date) => void;
  onMouseEnter: (date: Date) => void;
  onMouseUp: () => void;
  onMoveTask: (taskId: string, newStartDate: Date) => void;
  onResizeTask: (taskId: string, newStartDate: Date, newEndDate: Date) => void;
  onEditTask: (task: Task) => void;
}

export function CalendarTile({
  date,
  tasks,
  isCurrentMonth,
  isSelected,
  isDragging,
  onMouseDown,
  onMouseEnter,
  onMouseUp,
  onMoveTask,
  onResizeTask,
  onEditTask
}: CalendarTileProps) {
  const [{ isOver }, drop] = useDrop(() => ({
    accept: 'task',
    drop: (item: { taskId: string }) => {
      onMoveTask(item.taskId, date);
    },
    collect: (monitor) => ({
      isOver: !!monitor.isOver()
    })
  }), [date, onMoveTask]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    // Only allow drag selection if clicking on empty space (not on a task)
    if ((e.target as HTMLElement).closest('.task-bar')) {
      return;
    }
    e.preventDefault();
    onMouseDown(date);
  }, [date, onMouseDown]);

  const handleMouseEnter = useCallback(() => {
    if (isDragging) {
      onMouseEnter(date);
    }
  }, [date, isDragging, onMouseEnter]);

  const isToday = () => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const getTasksStartingOnDate = () => {
    return tasks.filter(task => {
      const taskStartDate = new Date(task.startDate.getFullYear(), task.startDate.getMonth(), task.startDate.getDate());
      const tileDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      return taskStartDate.getTime() === tileDate.getTime();
    });
  };

  return (
    <div
      ref={drop}
      className={`
        calendar-tile relative min-h-[120px] border-r border-b border-border p-2 cursor-pointer select-none
        ${isCurrentMonth ? 'bg-background' : 'bg-muted/30'}
        ${isSelected ? 'bg-accent' : ''}
        ${isOver ? 'bg-accent/80' : ''}
        hover:bg-accent/50 transition-colors
      `}
      data-date={date.toISOString()}
      onMouseDown={handleMouseDown}
      onMouseEnter={handleMouseEnter}
      onMouseUp={onMouseUp}
    >
      {/* Date Number */}
      <div className={`
        inline-flex items-center justify-center w-6 h-6 rounded-full
        ${isToday() ? 'bg-primary text-primary-foreground' : ''}
        ${!isCurrentMonth ? 'text-muted-foreground' : ''}
      `}>
        {date.getDate()}
      </div>

      {/* Tasks */}
      <div className="mt-2 space-y-1">
        {getTasksStartingOnDate().map((task, index) => (
          <TaskBar
            key={task.id}
            task={task}
            startDate={date}
            onEditTask={onEditTask}
            onResizeTask={onResizeTask}
            zIndex={tasks.length - index}
          />
        ))}
      </div>
    </div>
  );
}