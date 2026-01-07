import { useState, useEffect, useRef } from 'react';
import { Filter, X, ArrowUpDown } from 'lucide-react';

export interface FilterConfig {
    [key: string]: {
        type: 'text' | 'select' | 'number' | 'date' | 'boolean';
        label: string;
        options?: { value: string; label: string }[];
        placeholder?: string;
    };
}

export interface SortOption {
    field: string;
    label: string;
}

interface FilterSortBarProps {
    filters: FilterConfig;
    sortOptions: SortOption[];
    onFilterChange: (filters: Record<string, string>) => void;
    onSortChange: (field: string, order: 'asc' | 'desc') => void;
    defaultSortField?: string;
    defaultSortOrder?: 'asc' | 'desc';
}

const FilterSortBar = ({
    filters,
    sortOptions,
    onFilterChange,
    onSortChange,
    defaultSortField,
    defaultSortOrder = 'asc',
}: FilterSortBarProps) => {
    const [filterValues, setFilterValues] = useState<Record<string, string>>({});
    const [sortField, setSortField] = useState(defaultSortField || sortOptions[0]?.field || '');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>(defaultSortOrder);
    const [isExpanded, setIsExpanded] = useState(false);
    const debounceTimer = useRef<NodeJS.Timeout | null>(null);
    const isInitialMount = useRef(true);
    const lastFilterValuesRef = useRef<Record<string, string>>({});

    useEffect(() => {
        // Skip on initial mount to avoid triggering filter change with empty object
        if (isInitialMount.current) {
            isInitialMount.current = false;
            lastFilterValuesRef.current = filterValues;
            return;
        }

        // Only trigger if filterValues actually changed (deep comparison)
        const hasChanged = JSON.stringify(filterValues) !== JSON.stringify(lastFilterValuesRef.current);
        if (!hasChanged) {
            return;
        }

        // Debounce filter changes for text inputs to avoid too many API calls
        if (debounceTimer.current) {
            clearTimeout(debounceTimer.current);
        }
        
        debounceTimer.current = setTimeout(() => {
            lastFilterValuesRef.current = filterValues;
            onFilterChange(filterValues);
            // Collapse filters after applying them
            setIsExpanded(false);
        }, 300); // 300ms debounce

        return () => {
            if (debounceTimer.current) {
                clearTimeout(debounceTimer.current);
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filterValues]); // Only depend on filterValues, not onFilterChange

    useEffect(() => {
        // Skip on initial mount
        if (isInitialMount.current) {
            return;
        }
        
        if (sortField) {
            onSortChange(sortField, sortOrder);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sortField, sortOrder]); // Remove onSortChange from dependencies to avoid unnecessary calls

    const handleFilterChange = (key: string, value: string) => {
        setFilterValues(prev => {
            const updated = { ...prev };
            if (value === '' || value === null || value === undefined) {
                delete updated[key];
            } else {
                updated[key] = value;
            }
            return updated;
        });
    };

    const clearFilters = () => {
        setFilterValues({});
        lastFilterValuesRef.current = {};
        // Reset sort to defaults when clearing filters
        if (defaultSortField) {
            setSortField(defaultSortField);
        }
        setSortOrder(defaultSortOrder);
    };

    const hasActiveFilters = Object.keys(filterValues).length > 0;

    return (
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 mb-6">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <Filter className="text-gray-600" size={20} />
                    <h3 className="text-sm font-medium text-gray-700">Фильтры и сортировка</h3>
                    {hasActiveFilters && (
                        <span className="px-2 py-0.5 bg-primary-100 text-primary-700 text-xs font-medium rounded-full">
                            {Object.keys(filterValues).length}
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    {hasActiveFilters && (
                        <button
                            onClick={clearFilters}
                            className="text-xs text-gray-600 hover:text-gray-900 flex items-center gap-1"
                        >
                            <X size={14} />
                            Очистить
                        </button>
                    )}
                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="text-xs text-gray-600 hover:text-gray-900"
                    >
                        {isExpanded ? 'Свернуть' : 'Развернуть'}
                    </button>
                </div>
            </div>

            {isExpanded && (
                <div className="space-y-4">
                    {/* Filters */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {Object.entries(filters).map(([key, config]) => (
                            <div key={key}>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                    {config.label}
                                </label>
                                {config.type === 'text' && (
                                    <input
                                        type="text"
                                        value={filterValues[key] || ''}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            handleFilterChange(key, value);
                                        }}
                                        onBlur={(e) => {
                                            // Collapse filters when user finishes typing and moves away
                                            // Only collapse if there are active filters
                                            const hasActiveFilters = Object.keys(filterValues).length > 0;
                                            if (hasActiveFilters) {
                                                // Wait a bit to ensure debounce completes
                                                setTimeout(() => setIsExpanded(false), 350);
                                            }
                                        }}
                                        placeholder={config.placeholder}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    />
                                )}
                                {config.type === 'select' && (
                                    <select
                                        value={filterValues[key] || ''}
                                        onChange={(e) => {
                                            handleFilterChange(key, e.target.value);
                                            // Collapse after selecting
                                            setTimeout(() => setIsExpanded(false), 100);
                                        }}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    >
                                        <option value="">Все</option>
                                        {config.options?.map(opt => (
                                            <option key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </option>
                                        ))}
                                    </select>
                                )}
                                {config.type === 'number' && (
                                    <input
                                        type="number"
                                        value={filterValues[key] || ''}
                                        onChange={(e) => handleFilterChange(key, e.target.value)}
                                        onBlur={(e) => {
                                            const hasActiveFilters = Object.keys(filterValues).length > 0;
                                            if (hasActiveFilters) {
                                                setTimeout(() => setIsExpanded(false), 350);
                                            }
                                        }}
                                        placeholder={config.placeholder}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    />
                                )}
                                {config.type === 'date' && (
                                    <input
                                        type="date"
                                        value={filterValues[key] || ''}
                                        onChange={(e) => {
                                            handleFilterChange(key, e.target.value);
                                            // Collapse after selecting date
                                            setTimeout(() => setIsExpanded(false), 100);
                                        }}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    />
                                )}
                                {config.type === 'boolean' && (
                                    <select
                                        value={filterValues[key] || ''}
                                        onChange={(e) => {
                                            handleFilterChange(key, e.target.value);
                                            // Collapse after selecting
                                            setTimeout(() => setIsExpanded(false), 100);
                                        }}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    >
                                        <option value="">Все</option>
                                        <option value="true">Да</option>
                                        <option value="false">Нет</option>
                                    </select>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Sort */}
                    <div className="flex items-center gap-4 pt-4 border-t border-gray-200">
                        <div className="flex items-center gap-2">
                            <ArrowUpDown className="text-gray-600" size={18} />
                            <span className="text-xs font-medium text-gray-700">Сортировка:</span>
                        </div>
                        <select
                            value={sortField}
                            onChange={(e) => setSortField(e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        >
                            {sortOptions.map(opt => (
                                <option key={opt.field} value={opt.field}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                        <select
                            value={sortOrder}
                            onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
                            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        >
                            <option value="asc">По возрастанию</option>
                            <option value="desc">По убыванию</option>
                        </select>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FilterSortBar;

