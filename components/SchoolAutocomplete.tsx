/**
 * SchoolAutocomplete.tsx
 * School search autocomplete component for wizard integration
 * Displays school results with ranking, location, and curriculum offerings
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Search,
  School as SchoolIcon,
  MapPin,
  Trophy,
  GraduationCap,
  ChevronDown,
  X,
  Check,
  Star,
  Building2
} from 'lucide-react';
import { schoolService } from '../services/schoolData';
import { School, CurriculumType } from '../types';

// Curriculum color mapping
const CURRICULUM_COLORS: Record<CurriculumType, { bg: string; text: string }> = {
  NCEA: { bg: 'bg-blue-100', text: 'text-blue-700' },
  IB: { bg: 'bg-amber-100', text: 'text-amber-700' },
  Cambridge: { bg: 'bg-emerald-100', text: 'text-emerald-700' }
};

interface SchoolAutocompleteProps {
  value?: School | null;
  onChange: (school: School | null) => void;
  onCurriculumChange?: (curriculum: CurriculumType) => void;
  placeholder?: string;
  showRanking?: boolean;
  showCurricula?: boolean;
  autoSelectCurriculum?: boolean;
  disabled?: boolean;
  className?: string;
}

export const SchoolAutocomplete: React.FC<SchoolAutocompleteProps> = ({
  value,
  onChange,
  onCurriculumChange,
  placeholder = 'Search for your school...',
  showRanking = true,
  showCurricula = true,
  autoSelectCurriculum = true,
  disabled = false,
  className = ''
}) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [results, setResults] = useState<School[]>([]);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [showAllSchools, setShowAllSchools] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // Debounced search
  const handleSearch = useCallback((searchQuery: string) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      if (searchQuery.trim().length > 0) {
        const searchResults = schoolService.searchSchools(searchQuery);
        setResults(searchResults.slice(0, 10));
        setShowAllSchools(false);
      } else if (showAllSchools) {
        setResults(schoolService.getTopSchools(20));
      } else {
        setResults([]);
      }
      setHighlightedIndex(-1);
    }, 300);
  }, [showAllSchools]);

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newQuery = e.target.value;
    setQuery(newQuery);
    setIsOpen(true);
    handleSearch(newQuery);
  };

  // Handle school selection
  const handleSelectSchool = (school: School) => {
    onChange(school);
    setQuery(school.name);
    setIsOpen(false);
    setResults([]);

    // Auto-select curriculum if school has only one
    if (autoSelectCurriculum && onCurriculumChange && school.curricula.length === 1) {
      onCurriculumChange(school.curricula[0]);
    }
  };

  // Handle clear selection
  const handleClear = () => {
    onChange(null);
    setQuery('');
    setResults([]);
    inputRef.current?.focus();
  };

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        setIsOpen(true);
        if (query.trim().length === 0) {
          setShowAllSchools(true);
          setResults(schoolService.getTopSchools(20));
        }
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex(prev =>
          prev < results.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex(prev => prev > 0 ? prev - 1 : 0);
        break;
      case 'Enter':
        e.preventDefault();
        if (highlightedIndex >= 0 && highlightedIndex < results.length) {
          handleSelectSchool(results[highlightedIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setHighlightedIndex(-1);
        break;
    }
  };

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Scroll highlighted item into view
  useEffect(() => {
    if (highlightedIndex >= 0 && dropdownRef.current) {
      const items = dropdownRef.current.querySelectorAll('[data-school-item]');
      if (items[highlightedIndex]) {
        items[highlightedIndex].scrollIntoView({ block: 'nearest' });
      }
    }
  }, [highlightedIndex]);

  // Update query when value changes externally
  useEffect(() => {
    if (value) {
      setQuery(value.name);
    }
  }, [value]);

  return (
    <div className={`relative ${className}`}>
      {/* Input Field */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="w-5 h-5 text-gray-400" />
        </div>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            setIsOpen(true);
            if (query.trim().length === 0) {
              setShowAllSchools(true);
              setResults(schoolService.getTopSchools(20));
            }
          }}
          placeholder={placeholder}
          disabled={disabled}
          className={`
            w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg
            focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500
            disabled:bg-gray-100 disabled:cursor-not-allowed
            text-sm transition-all
          `}
        />
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center gap-1">
          {value && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 text-gray-400 hover:text-gray-600 rounded"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </div>

      {/* Dropdown */}
      {isOpen && (
        <div
          ref={dropdownRef}
          className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-sm max-h-80 overflow-y-auto"
        >
          {results.length > 0 ? (
            <>
              {showAllSchools && query.trim().length === 0 && (
                <div className="px-3 py-2 bg-gray-50 border-b border-gray-100">
                  <span className="text-xs text-gray-500 font-medium">Top NZ Schools</span>
                </div>
              )}
              {results.map((school, index) => (
                <div
                  key={school.id}
                  data-school-item
                  onClick={() => handleSelectSchool(school)}
                  className={`
                    px-3 py-3 cursor-pointer transition-colors
                    ${highlightedIndex === index ? 'bg-indigo-50' : 'hover:bg-gray-50'}
                    ${value?.id === school.id ? 'bg-indigo-50' : ''}
                    ${index < results.length - 1 ? 'border-b border-gray-100' : ''}
                  `}
                >
                  <div className="flex items-start gap-3">
                    {/* School Icon / Ranking */}
                    <div className="flex-shrink-0">
                      {showRanking && school.ranking && school.ranking <= 10 ? (
                        <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center">
                          <span className="text-xs font-medium text-amber-700">#{school.ranking}</span>
                        </div>
                      ) : showRanking && school.ranking ? (
                        <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                          <span className="text-xs font-medium text-gray-600">#{school.ranking}</span>
                        </div>
                      ) : (
                        <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                          <SchoolIcon className="w-4 h-4 text-indigo-600" />
                        </div>
                      )}
                    </div>

                    {/* School Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-800 truncate">{school.name}</span>
                        {value?.id === school.id && (
                          <Check className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                        )}
                      </div>

                      {/* Location & Type */}
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {school.location}
                        </span>
                        <span className="text-xs text-gray-400 flex items-center gap-1">
                          <Building2 className="w-3 h-3" />
                          {school.type}
                        </span>
                      </div>

                      {/* Curricula */}
                      {showCurricula && (
                        <div className="flex items-center gap-1.5 mt-2">
                          {school.curricula.map(curriculum => (
                            <span
                              key={curriculum}
                              className={`
                                px-2 py-0.5 rounded-full text-xs font-medium
                                ${CURRICULUM_COLORS[curriculum].bg}
                                ${CURRICULUM_COLORS[curriculum].text}
                              `}
                            >
                              {curriculum}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </>
          ) : query.trim().length > 0 ? (
            <div className="px-4 py-3 text-center">
              <SchoolIcon className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No schools found for "{query}"</p>
              <p className="text-xs text-gray-400 mt-1">Try a different search term</p>
            </div>
          ) : (
            <div className="px-4 py-4 text-center">
              <p className="text-sm text-gray-500">Start typing to search schools</p>
            </div>
          )}
        </div>
      )}

      {/* Selected School Display */}
      {value && !isOpen && (
        <div className="mt-3 p-3 bg-indigo-50 border border-indigo-200 rounded-lg">
          <div className="flex items-start gap-3">
            {/* School Icon / Ranking */}
            {showRanking && value.ranking && value.ranking <= 10 ? (
              <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Trophy className="w-5 h-5 text-amber-600" />
              </div>
            ) : (
              <div className="w-10 h-10 bg-indigo-200 rounded-full flex items-center justify-center flex-shrink-0">
                <GraduationCap className="w-5 h-5 text-indigo-600" />
              </div>
            )}

            {/* School Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-indigo-800">{value.name}</span>
                {showRanking && value.ranking && (
                  <span className="text-xs font-medium text-indigo-600 bg-indigo-100 px-2 py-0.5 rounded-full">
                    Rank #{value.ranking}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3 mt-1 text-sm text-indigo-600">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {value.location}
                </span>
                <span className="flex items-center gap-1">
                  <Building2 className="w-3 h-3" />
                  {value.type}
                </span>
              </div>

              {/* Curricula */}
              {showCurricula && (
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs text-gray-500">Available curricula:</span>
                  {value.curricula.map(curriculum => (
                    <span
                      key={curriculum}
                      className={`
                        px-2 py-0.5 rounded-full text-xs font-medium
                        ${CURRICULUM_COLORS[curriculum].bg}
                        ${CURRICULUM_COLORS[curriculum].text}
                      `}
                    >
                      {curriculum}
                    </span>
                  ))}
                </div>
              )}

              {/* Notes */}
              {value.notes && (
                <p className="mt-2 text-xs text-indigo-600 italic">
                  {value.notes}
                </p>
              )}

              {/* Strengths */}
              {value.strengths && value.strengths.length > 0 && (
                <div className="flex items-center gap-2 mt-2">
                  <Star className="w-3 h-3 text-amber-500" />
                  <span className="text-xs text-gray-600">
                    {value.strengths.slice(0, 3).join(' | ')}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SchoolAutocomplete;
