import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Task, TaskCategory, TaskSelection } from './TaskPlanner';

interface TaskModalProps {
  isOpen: boolean;
  task?: Task | null;
  taskSelection?: TaskSelection | null;
  onSave: (name: string, category: TaskCategory) => void | ((task: Task) => void);
  onClose: () => void;
}

export function TaskModal({ isOpen, task, taskSelection, onSave, onClose }: TaskModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<TaskCategory>('To Do');

  useEffect(() => {
    if (task) {
      setName(task.name);
      setCategory(task.category);
    } else {
      setName('');
      setCategory('To Do');
    }
  }, [task]);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const handleSave = () => {
    if (!name.trim()) return;

    if (task) {
      // Editing existing task
      const updatedTask: Task = {
        ...task,
        name: name.trim(),
        category
      };
      (onSave as (task: Task) => void)(updatedTask);
    } else {
      // Creating new task
      (onSave as (name: string, category: TaskCategory) => void)(name.trim(), category);
    }
  };

  const getDuration = () => {
    if (task) {
      const days = Math.ceil((task.endDate.getTime() - task.startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      return days;
    }
    if (taskSelection) {
      const days = Math.ceil((taskSelection.endDate.getTime() - taskSelection.startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      return days;
    }
    return 1;
  };

  const getDateRange = () => {
    if (task) {
      return `${formatDate(task.startDate)} - ${formatDate(task.endDate)}`;
    }
    if (taskSelection) {
      return `${formatDate(taskSelection.startDate)} - ${formatDate(taskSelection.endDate)}`;
    }
    return '';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {task ? 'Edit Task' : 'Create Task'}
          </DialogTitle>
          <DialogDescription>
            {task ? 'Modify the task details below.' : 'Create a new task by filling out the form below.'}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="taskName">Task Name</Label>
            <Input
              id="taskName"
              placeholder="Enter task name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSave();
                }
              }}
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select value={category} onValueChange={(value: TaskCategory) => setCategory(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="To Do">To Do</SelectItem>
                <SelectItem value="In Progress">In Progress</SelectItem>
                <SelectItem value="Review">Review</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {(task || taskSelection) && (
            <div className="space-y-2">
              <Label>Date Range</Label>
              <div className="text-muted-foreground bg-muted/50 p-3 rounded-md">
                <p>{getDateRange()}</p>
                <p>{getDuration()} day{getDuration() !== 1 ? 's' : ''}</p>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end space-x-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button 
            onClick={handleSave}
            disabled={!name.trim()}
          >
            {task ? 'Update' : 'Create'} Task
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}