import React from 'react';
import { Input } from './ui/input';
import { Checkbox } from './ui/checkbox';
import { Label } from './ui/label';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Search } from 'lucide-react';
import { Filters, TaskCategory } from './TaskPlanner';

interface FilterPanelProps {
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
  totalTasks: number;
  filteredTaskCount: number;
}

export function FilterPanel({ filters, onFiltersChange, totalTasks, filteredTaskCount }: FilterPanelProps) {
  const handleCategoryChange = (category: TaskCategory, checked: boolean) => {
    const newCategories = checked
      ? [...filters.categories, category]
      : filters.categories.filter(c => c !== category);
    
    onFiltersChange({
      ...filters,
      categories: newCategories
    });
  };

  const handleTimeFilterChange = (value: string) => {
    onFiltersChange({
      ...filters,
      timeFilter: value as '1week' | '2weeks' | '3weeks' | 'all'
    });
  };

  const handleSearchChange = (value: string) => {
    onFiltersChange({
      ...filters,
      searchQuery: value
    });
  };

  const categories: TaskCategory[] = ['To Do', 'In Progress', 'Review', 'Completed'];

  return (
    <div className="w-80 bg-card border-r border-border p-6 h-full overflow-y-auto">
      <div className="space-y-8">
        {/* Search */}
        <div className="space-y-3">
          <h3>Search Tasks</h3>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search by task name..."
              value={filters.searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Category Filters */}
        <div className="space-y-4">
          <h3>Categories</h3>
          <div className="space-y-3">
            {categories.map((category) => (
              <div key={category} className="flex items-center space-x-2">
                <Checkbox
                  id={category}
                  checked={filters.categories.includes(category)}
                  onCheckedChange={(checked) => 
                    handleCategoryChange(category, checked as boolean)
                  }
                />
                <Label 
                  htmlFor={category}
                  className="cursor-pointer"
                >
                  {category}
                </Label>
              </div>
            ))}
          </div>
        </div>

        {/* Time-Based Filters */}
        <div className="space-y-4">
          <h3>Time Range</h3>
          <RadioGroup 
            value={filters.timeFilter} 
            onValueChange={handleTimeFilterChange}
            className="space-y-2"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="all" id="all" />
              <Label htmlFor="all">All tasks</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="1week" id="1week" />
              <Label htmlFor="1week">Tasks within 1 week</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="2weeks" id="2weeks" />
              <Label htmlFor="2weeks">Tasks within 2 weeks</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="3weeks" id="3weeks" />
              <Label htmlFor="3weeks">Tasks within 3 weeks</Label>
            </div>
          </RadioGroup>
        </div>

        {/* Filter Summary */}
        <div className="pt-4 border-t border-border">
          <h4 className="mb-2">Filter Results</h4>
          <div className="text-muted-foreground space-y-2">
            <div className="bg-accent/50 p-3 rounded-lg">
              <p className="text-foreground">
                Showing <strong>{filteredTaskCount}</strong> of <strong>{totalTasks}</strong> tasks
              </p>
            </div>
            <div className="space-y-1">
              <p>Categories: {filters.categories.length} selected</p>
              <p>Time Range: {
                filters.timeFilter === 'all' ? 'All time periods' : 
                filters.timeFilter === '1week' ? 'Next 7 days' :
                filters.timeFilter === '2weeks' ? 'Next 14 days' :
                'Next 21 days'
              }</p>
              {filters.searchQuery && (
                <p>Search: "{filters.searchQuery}"</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}