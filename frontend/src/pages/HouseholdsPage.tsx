import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getHouseholds, createHousehold, getVillages } from '../api';
import type { Household, Village } from '../types';
import { Plus, Eye, Building, Upload } from 'lucide-react';
import Modal from '../components/Modal';
import HouseholdForm from '../components/HouseholdForm';
import FilterSortBar from '../components/FilterSortBar';
import type { FilterConfig, SortOption } from '../components/FilterSortBar';
import ImportModal from '../components/ImportModal';
import { importHouseholds } from '../api';

const HouseholdsPage = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [filters, setFilters] = useState<Record<string, string>>({});
    const [sortField, setSortField] = useState('village_name');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    const queryClient = useQueryClient();

    const { data: villages } = useQuery({
        queryKey: ['villages'],
        queryFn: () => getVillages()
    });

    const filterConfig: FilterConfig = {
        number: {
            type: 'text',
            label: 'Номер двора',
            placeholder: 'Поиск по номеру...',
        },
        village_id: {
            type: 'select',
            label: 'Поселение',
            options: (villages || []).map((v: Village) => ({
                value: v.id,
                label: v.name,
            })) || [],
        },
    };

    const sortOptions: SortOption[] = [
        { field: 'number', label: 'Номер двора' },
        { field: 'village_name', label: 'Поселение' },
        { field: 'created_at', label: 'Дата создания' },
    ];

    const queryParams = useMemo(() => {
        const params = new URLSearchParams();
        if (filters.number) params.append('number', filters.number);
        if (filters.village_id) params.append('village_id', filters.village_id);
        if (sortField) params.append('sort_by', sortField);
        if (sortOrder) params.append('sort_order', sortOrder);
        return params.toString();
    }, [filters, sortField, sortOrder]);
    
    const { data: households, isLoading, error } = useQuery({
        queryKey: ['households', queryParams],
        queryFn: () => getHouseholds(queryParams),
        keepPreviousData: true, // Keep previous data while loading new filtered results
    });

    const createMutation = useMutation({
        mutationFn: createHousehold,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['households'] });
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
            <span className="block sm:inline"> Не удалось загрузить дворы.</span>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-medium text-gray-900 mb-1">Дворы</h1>
                    <p className="text-sm text-gray-500">Список дворов по поселениям</p>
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
                title="Добавить двор"
            >
                <HouseholdForm
                    onSubmit={async (data) => {
                        await createMutation.mutateAsync(data);
                    }}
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
                defaultSortField="village_name"
                defaultSortOrder="asc"
            />

            <div className="mdc-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Номер двора</th>
                                <th className="px-6 py-4 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Поселение</th>
                                <th className="px-6 py-4 text-right text-xs font-medium text-gray-600 uppercase tracking-wider">Действия</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-100">
                            {households?.map((household: Household) => (
                                <tr key={household.id} className="hover:bg-gray-50 transition-colors duration-150">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-2">
                                            <div className="p-1.5 bg-secondary-50 rounded">
                                                <Building className="text-secondary-600" size={16} />
                                            </div>
                                            <span className="text-sm font-medium text-gray-900">Двор № {household.number}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {household.village_name ? (
                                            <Link 
                                                to={`/villages/${household.village_id}`}
                                                className="text-sm text-primary-600 hover:text-primary-700 hover:underline font-medium"
                                            >
                                                {household.village_name}
                                            </Link>
                                        ) : (
                                            <div className="text-sm text-gray-400">Не указано</div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right">
                                        <Link to={`/households/${household.id}`} className="mdc-button-text text-sm inline-flex items-center gap-1">
                                            <Eye size={16} />
                                            Подробнее
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {households?.length === 0 && (
                <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                    <p className="text-gray-500 text-lg">Дворы не найдены.</p>
                </div>
            )}

            <ImportModal
                isOpen={isImportModalOpen}
                onClose={() => setIsImportModalOpen(false)}
                onImport={async (file: File) => {
                    const result = await importHouseholds(file);
                    queryClient.invalidateQueries({ queryKey: ['households'] });
                    return result;
                }}
                title="Импорт дворов из CSV"
            />
        </div>
    );
};

export default HouseholdsPage;
