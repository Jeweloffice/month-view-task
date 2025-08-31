import React, { useState, useCallback, useMemo } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { MonthCalendar } from './MonthCalendar';
import { FilterPanel } from './FilterPanel';
import { TaskModal } from './TaskModal';

export type TaskCategory = 'To Do' | 'In Progress' | 'Review' | 'Completed';

export interface Task {
  id: string;
  name: string;
  startDate: Date;
  endDate: Date;
  category: TaskCategory;
}

export interface TaskSelection {
  startDate: Date;
  endDate: Date;
}

export interface Filters {
  categories: TaskCategory[];
  timeFilter: '1week' | '2weeks' | '3weeks' | 'all';
  searchQuery: string;
}

export function TaskPlanner() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const now = new Date();
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);
    
    // Sample tasks for demonstration with various time ranges
    return [
      // Tasks within 1 week (0-7 days)
      {
        id: '1',
        name: 'Today: Urgent Meeting',
        startDate: new Date(today),
        endDate: new Date(today),
        category: 'In Progress'
      },
      {
        id: '2',
        name: 'Week 1: Project Kickoff',
        startDate: new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000), // 3 days from today
        endDate: new Date(today.getTime() + 4 * 24 * 60 * 60 * 1000), // 4 days from today
        category: 'To Do'
      },
      {
        id: '3',
        name: 'Week 1: Review Documents',
        startDate: new Date(today.getTime() + 6 * 24 * 60 * 60 * 1000), // 6 days from today
        endDate: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000), // 7 days from today
        category: 'Review'
      },
      
      // Tasks within 2 weeks (8-14 days)
      {
        id: '4',
        name: 'Week 2: Design Phase',
        startDate: new Date(today.getTime() + 10 * 24 * 60 * 60 * 1000), // 10 days from today
        endDate: new Date(today.getTime() + 12 * 24 * 60 * 60 * 1000), // 12 days from today
        category: 'In Progress'
      },
      {
        id: '5',
        name: 'Week 2: Client Presentation',
        startDate: new Date(today.getTime() + 13 * 24 * 60 * 60 * 1000), // 13 days from today
        endDate: new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000), // 14 days from today
        category: 'To Do'
      },
      
      // Tasks within 3 weeks (15-21 days)
      {
        id: '6',
        name: 'Week 3: Development Sprint',
        startDate: new Date(today.getTime() + 17 * 24 * 60 * 60 * 1000), // 17 days from today
        endDate: new Date(today.getTime() + 19 * 24 * 60 * 60 * 1000), // 19 days from today
        category: 'In Progress'
      },
      {
        id: '7',
        name: 'Week 3: Final Review',
        startDate: new Date(today.getTime() + 20 * 24 * 60 * 60 * 1000), // 20 days from today
        endDate: new Date(today.getTime() + 21 * 24 * 60 * 60 * 1000), // 21 days from today
        category: 'Review'
      },
      
      // Tasks beyond 3 weeks (should only show when "All tasks" is selected)
      {
        id: '8',
        name: 'Month 2: Major Milestone',
        startDate: new Date(today.getTime() + 28 * 24 * 60 * 60 * 1000), // 28 days from today
        endDate: new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000), // 30 days from today
        category: 'Completed'
      },
      {
        id: '9',
        name: 'Future: Long-term Project',
        startDate: new Date(today.getTime() + 45 * 24 * 60 * 60 * 1000), // 45 days from today
        endDate: new Date(today.getTime() + 50 * 24 * 60 * 60 * 1000), // 50 days from today
        category: 'To Do'
      }
    ];
  });
  
  const [taskSelection, setTaskSelection] = useState<TaskSelection | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [currentDate] = useState(new Date()); // Current date
  
  const [filters, setFilters] = useState<Filters>({
    categories: ['To Do', 'In Progress', 'Review', 'Completed'],
    timeFilter: 'all',
    searchQuery: ''
  });

  const filteredTasks = useMemo(() => {
    let filtered = tasks.filter(task => 
      filters.categories.includes(task.category)
    );

    // Apply search filter
    if (filters.searchQuery) {
      filtered = filtered.filter(task =>
        task.name.toLowerCase().includes(filters.searchQuery.toLowerCase())
      );
    }

    // Apply time filter
    if (filters.timeFilter !== 'all') {
      const today = new Date();
      // Reset time to start of day for accurate date comparison
      today.setHours(0, 0, 0, 0);
      
      const daysMap = { '1week': 7, '2weeks': 14, '3weeks': 21 };
      const maxDays = daysMap[filters.timeFilter];
      const endDate = new Date(today);
      endDate.setDate(endDate.getDate() + maxDays);
      endDate.setHours(23, 59, 59, 999); // End of the last day
      
      filtered = filtered.filter(task => {
        const taskStartDate = new Date(task.startDate);
        taskStartDate.setHours(0, 0, 0, 0);
        
        // Task starts from today up to the end date (inclusive)
        return taskStartDate >= today && taskStartDate <= endDate;
      });
    }

    return filtered;
  }, [tasks, filters]);

  const handleTaskSelection = useCallback((selection: TaskSelection | null) => {
    setTaskSelection(selection);
  }, []);

  const handleCreateTask = useCallback((name: string, category: TaskCategory) => {
    if (!taskSelection) return;
    
    const newTask: Task = {
      id: Date.now().toString(),
      name,
      startDate: taskSelection.startDate,
      endDate: taskSelection.endDate,
      category
    };
    
    setTasks(prev => [...prev, newTask]);
    setTaskSelection(null);
  }, [taskSelection]);

  const handleUpdateTask = useCallback((updatedTask: Task) => {
    setTasks(prev => prev.map(task => 
      task.id === updatedTask.id ? updatedTask : task
    ));
    setEditingTask(null);
  }, []);

  const handleMoveTask = useCallback((taskId: string, newStartDate: Date) => {
    setTasks(prev => prev.map(task => {
      if (task.id === taskId) {
        const duration = Math.ceil((task.endDate.getTime() - task.startDate.getTime()) / (1000 * 60 * 60 * 24));
        const newEndDate = new Date(newStartDate.getTime() + duration * 24 * 60 * 60 * 1000);
        return { ...task, startDate: newStartDate, endDate: newEndDate };
      }
      return task;
    }));
  }, []);

  const handleResizeTask = useCallback((taskId: string, newStartDate: Date, newEndDate: Date) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId ? { ...task, startDate: newStartDate, endDate: newEndDate } : task
    ));
  }, []);

  const handleEditTask = useCallback((task: Task) => {
    setEditingTask(task);
  }, []);

  const handleCloseModal = useCallback(() => {
    setTaskSelection(null);
    setEditingTask(null);
  }, []);

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="h-screen flex bg-background">
        <FilterPanel 
          filters={filters}
          onFiltersChange={setFilters}
          totalTasks={tasks.length}
          filteredTaskCount={filteredTasks.length}
        />
        <div className="flex-1 flex flex-col">
          <MonthCalendar
            currentDate={currentDate}
            tasks={filteredTasks}
            onTaskSelection={handleTaskSelection}
            onMoveTask={handleMoveTask}
            onResizeTask={handleResizeTask}
            onEditTask={handleEditTask}
          />
        </div>
        
        {(taskSelection || editingTask) && (
          <TaskModal
            isOpen={true}
            task={editingTask}
            taskSelection={taskSelection}
            onSave={editingTask ? handleUpdateTask : handleCreateTask}
            onClose={handleCloseModal}
          />
        )}
      </div>
    </DndProvider>
  );
}