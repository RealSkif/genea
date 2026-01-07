import { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { searchVillages } from '../api';
import type { Village } from '../types';
import { Search, MapPin } from 'lucide-react';

interface VillageSearchProps {
    onSelect: (village: Village) => void;
    onClear?: () => void;
    onSearchResults?: (results: Village[]) => void;
}

const VillageSearch = ({ onSelect, onClear, onSearchResults }: VillageSearchProps) => {
    const [query, setQuery] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const inputRef = useRef<HTMLInputElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const { data: suggestions, isLoading } = useQuery({
        queryKey: ['village-search', query],
        queryFn: () => searchVillages(query, 10),
        enabled: query.length >= 2,
        staleTime: 30000,
        keepPreviousData: true, // Keep previous results while loading new ones
    });

    // Keep dropdown open when query is >= 2 characters
    useEffect(() => {
        if (query.length >= 2) {
            setIsOpen(true);
        } else if (query.length < 2) {
            setIsOpen(false);
        }
    }, [query]);

    // Track previous suggestions to avoid clearing filter during loading
    const prevSuggestionsRef = useRef<Village[] | undefined>(undefined);
    
    // Notify parent component when search results change
    useEffect(() => {
        if (!onSearchResults) return;
        
        if (query.length >= 2) {
            // Only update when we have new results and not loading
            // Don't clear filter while loading - keep previous results visible
            if (!isLoading && suggestions !== undefined) {
                // Only update if suggestions actually changed (by reference or content)
                const suggestionsChanged = 
                    prevSuggestionsRef.current === undefined ||
                    prevSuggestionsRef.current.length !== suggestions.length ||
                    prevSuggestionsRef.current.some((v, i) => v.id !== suggestions[i]?.id);
                
                if (suggestionsChanged) {
                    prevSuggestionsRef.current = suggestions;
                    if (suggestions.length > 0) {
                        onSearchResults(suggestions);
                    } else {
                        // No results found - clear map only when we have confirmed no results
                        onSearchResults([]);
                    }
                }
            }
            // If loading, don't do anything - keep previous filter active
        } else if (query.length === 0) {
            // Only clear when query is completely empty
            prevSuggestionsRef.current = undefined;
            onSearchResults([]);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [suggestions, query, isLoading]); // onSearchResults is stable via useCallback in parent

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = e.target.value;
        setQuery(newValue);
        setSelectedIndex(-1);
        // Keep dropdown open if query is >= 2 characters
        if (newValue.length >= 2) {
            setIsOpen(true);
        } else if (newValue.length === 0) {
            setIsOpen(false);
            // Clear search results when input is cleared
            if (onSearchResults) {
                onSearchResults([]);
            }
            if (onClear) {
                onClear();
            }
        }
    };

    const handleSelect = (village: Village) => {
        setQuery(village.name);
        setIsOpen(false);
        onSelect(village);
        setSelectedIndex(-1);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (!suggestions || suggestions.length === 0) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIndex(prev => 
                prev < suggestions.length - 1 ? prev + 1 : prev
            );
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
        } else if (e.key === 'Enter' && selectedIndex >= 0) {
            e.preventDefault();
            handleSelect(suggestions[selectedIndex]);
        } else if (e.key === 'Escape') {
            setIsOpen(false);
            setSelectedIndex(-1);
        }
    };

    const highlightMatch = (text: string, searchQuery: string) => {
        if (!searchQuery) return text;
        const parts = text.split(new RegExp(`(${searchQuery})`, 'gi'));
        return parts.map((part, i) => 
            part.toLowerCase() === searchQuery.toLowerCase() ? (
                <mark key={i} className="bg-primary-200 text-primary-900 px-0.5 rounded">
                    {part}
                </mark>
            ) : part
        );
    };

    return (
        <div className="relative w-full">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    onFocus={() => {
                        if (query.length >= 2) {
                            setIsOpen(true);
                        }
                    }}
                    placeholder="Поиск поселений (например: Степн, Степной, Степное)..."
                    className="w-full pl-10 pr-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900 placeholder-gray-400"
                />
            </div>

            {isOpen && query.length >= 2 && (
                <div
                    ref={dropdownRef}
                    className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-80 overflow-y-auto"
                >
                    {isLoading ? (
                        <div className="p-4 text-center text-gray-500">
                            Поиск...
                        </div>
                    ) : suggestions && suggestions.length > 0 ? (
                        <ul className="py-1">
                            {suggestions.map((village, index) => (
                                <li
                                    key={village.id}
                                    onClick={() => handleSelect(village)}
                                    className={`px-4 py-3 cursor-pointer transition-colors flex items-center gap-3 ${
                                        index === selectedIndex
                                            ? 'bg-primary-50 text-primary-900'
                                            : 'hover:bg-gray-50 text-gray-900'
                                    }`}
                                >
                                    <MapPin className="text-primary-600 flex-shrink-0" size={18} />
                                    <div className="flex-1 min-w-0">
                                        <div className="font-medium">
                                            {highlightMatch(village.name, query)}
                                        </div>
                                        {village.latitude != null && village.longitude != null && (
                                            <div className="text-xs text-gray-500 mt-0.5">
                                                {village.latitude.toFixed(4)}, {village.longitude.toFixed(4)}
                                            </div>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="p-4 text-center text-gray-500">
                            Ничего не найдено
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default VillageSearch;

