import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getPeople, createPerson, importPeople } from '../api';
import type { Person, PaginatedResponse } from '../types';
import { Plus, Eye, Users, Upload } from 'lucide-react';
import Modal from '../components/Modal';
import PersonForm from '../components/PersonForm';
import Pagination from '../components/Pagination';
import FilterSortBar from '../components/FilterSortBar';
import type { FilterConfig, SortOption } from '../components/FilterSortBar';
import ImportModal from '../components/ImportModal';

const PeoplePage = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(20);
    const [filters, setFilters] = useState<Record<string, string>>({});
    const [sortField, setSortField] = useState('last_name');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    const queryClient = useQueryClient();

    const filterConfig: FilterConfig = {
        first_name: {
            type: 'text',
            label: 'Имя',
            placeholder: 'Поиск по имени...',
        },
        last_name: {
            type: 'text',
            label: 'Фамилия',
            placeholder: 'Поиск по фамилии...',
        },
        gender: {
            type: 'select',
            label: 'Пол',
            options: [
                { value: 'male', label: 'Мужской' },
                { value: 'female', label: 'Женский' },
            ],
        },
        birth_year_from: {
            type: 'number',
            label: 'Год рождения от',
            placeholder: '1850',
        },
        birth_year_to: {
            type: 'number',
            label: 'Год рождения до',
            placeholder: '1900',
        },
    };

    const sortOptions: SortOption[] = [
        { field: 'last_name', label: 'Фамилия' },
        { field: 'first_name', label: 'Имя' },
        { field: 'birth_year', label: 'Год рождения' },
        { field: 'created_at', label: 'Дата создания' },
    ];

    const queryParams = useMemo(() => {
        const params = new URLSearchParams();
        if (filters.first_name) params.append('first_name', filters.first_name);
        if (filters.last_name) params.append('last_name', filters.last_name);
        if (filters.gender) params.append('gender', filters.gender);
        if (filters.birth_year_from) params.append('birth_year_from', filters.birth_year_from);
        if (filters.birth_year_to) params.append('birth_year_to', filters.birth_year_to);
        if (sortField) params.append('sort_by', sortField);
        if (sortOrder) params.append('sort_order', sortOrder);
        return params.toString();
    }, [filters, sortField, sortOrder]);

    // Use filters if any are set, otherwise use pagination
    const hasFilters = Object.keys(filters).length > 0 || sortField !== 'last_name' || sortOrder !== 'asc';
    
    const { data: response, isLoading, error } = useQuery({
        queryKey: hasFilters ? ['people', queryParams] : ['people', page, pageSize],
        queryFn: () => hasFilters ? getPeople(undefined, undefined, queryParams) : getPeople(page, pageSize),
        keepPreviousData: true, // Keep previous data while loading new filtered results
    });

    // Handle both paginated and non-paginated responses
    const people = (response as PaginatedResponse<Person>)?.data || (response as Person[]) || [];
    const pagination = (response as PaginatedResponse<Person>);

    const createMutation = useMutation({
        mutationFn: createPerson,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['people'] });
            setIsModalOpen(false);
        },
    });

    if (isLoading) return (
        <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
    );

    if (error) return (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative" role="alert">
            <strong className="font-bold">Ошибка!</strong>
            <span className="block sm:inline"> Не удалось загрузить людей.</span>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-medium text-gray-900 mb-1">Люди</h1>
                    <p className="text-sm text-gray-500">Реестр людей в архиве</p>
                </div>
                <div className="flex gap-2">
                    <button 
                        onClick={() => setIsImportModalOpen(true)}
                        className="mdc-button mdc-button-outlined flex items-center gap-2"
                    >
                        <Upload size={18} />
                        <span>Импорт</span>
                    </button>
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="mdc-button mdc-button-contained flex items-center gap-2"
                    >
                        <Plus size={18} />
                        <span>Добавить</span>
                    </button>
                </div>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Добавить человека"
            >
                <PersonForm
                    onSubmit={createMutation.mutateAsync}
                    onCancel={() => setIsModalOpen(false)}
                />
            </Modal>

            <FilterSortBar
                filters={filterConfig}
                sortOptions={sortOptions}
                onFilterChange={setFilters}
                onSortChange={(field, order) => {
                    setSortField(field);
                    setSortOrder(order);
                }}
                defaultSortField="last_name"
                defaultSortOrder="asc"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {people?.map((person: Person) => (
                    <div key={person.id} className="mdc-card p-5 group cursor-pointer">
                        <Link to={`/people/${person.id}`} className="block">
                            <div className="flex items-start gap-3 mb-4">
                                <div className="p-2.5 bg-accent-50 rounded-lg group-hover:bg-accent-100 transition-colors">
                                    <Users className="text-accent-600" size={20} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="text-lg font-medium text-gray-900 leading-tight mb-1 group-hover:text-primary-700 transition-colors">
                                        {person.last_name} {person.first_name}
                                    </h3>
                                    {person.middle_name && (
                                        <p className="text-sm text-gray-600 mb-2">{person.middle_name}</p>
                                    )}
                                    <div className="flex items-center gap-3 text-xs text-gray-500">
                                        {person.birth_year && (
                                            <span className="mdc-chip bg-gray-100 text-gray-700">
                                                р. {person.birth_year}
                                            </span>
                                        )}
                                        {person.gender && (
                                            <span className="mdc-chip bg-secondary-100 text-secondary-700">
                                                {person.gender === 'male' ? 'М' : 'Ж'}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                                <span className="text-xs text-gray-500">Подробнее</span>
                                <Eye size={16} className="text-primary-500 group-hover:text-primary-700 transition-colors" />
                            </div>
                        </Link>
                    </div>
                ))}
            </div>

            {people?.length === 0 && (
                <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                    <p className="text-gray-500 text-lg">Люди не найдены.</p>
                </div>
            )}

            {!hasFilters && pagination && pagination.total_pages > 0 && (
                <Pagination
                    currentPage={page}
                    totalPages={pagination.total_pages}
                    pageSize={pageSize}
                    total={pagination.total}
                    onPageChange={(newPage) => {
                        setPage(newPage);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onPageSizeChange={(newPageSize) => {
                        setPageSize(newPageSize);
                        setPage(1);
                    }}
                />
            )}

            <ImportModal
                isOpen={isImportModalOpen}
                onClose={() => setIsImportModalOpen(false)}
                onImport={async (file) => {
                    const result = await importPeople(file);
                    queryClient.invalidateQueries({ queryKey: ['people'] });
                    return result;
                }}
                title="Импорт людей из CSV"
            />
        </div>
    );
};

export default PeoplePage;
