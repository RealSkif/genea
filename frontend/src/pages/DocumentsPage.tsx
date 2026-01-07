import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getDocuments, createDocument } from '../api';
import type { GenealogyDocument } from '../types';
import { Plus, Eye, Upload } from 'lucide-react';
import Modal from '../components/Modal';
import DocumentForm from '../components/DocumentForm';
import FilterSortBar from '../components/FilterSortBar';
import type { FilterConfig, SortOption } from '../components/FilterSortBar';
import ImportModal from '../components/ImportModal';
import { importDocuments } from '../api';

const DocumentsPage = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [filters, setFilters] = useState<Record<string, string>>({});
    const [sortField, setSortField] = useState('title');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    const queryClient = useQueryClient();

    const filterConfig: FilterConfig = {
        title: {
            type: 'text',
            label: 'Название',
            placeholder: 'Поиск по названию...',
        },
        type: {
            type: 'text',
            label: 'Тип',
            placeholder: 'Тип документа...',
        },
        date_from: {
            type: 'date',
            label: 'Дата от',
        },
        date_to: {
            type: 'date',
            label: 'Дата до',
        },
    };

    const sortOptions: SortOption[] = [
        { field: 'title', label: 'Название' },
        { field: 'date', label: 'Дата' },
        { field: 'created_at', label: 'Дата создания' },
    ];

    const queryParams = useMemo(() => {
        const params = new URLSearchParams();
        if (filters.title) params.append('title', filters.title);
        if (filters.type) params.append('type', filters.type);
        if (filters.date_from) params.append('date_from', filters.date_from);
        if (filters.date_to) params.append('date_to', filters.date_to);
        if (sortField) params.append('sort_by', sortField);
        if (sortOrder) params.append('sort_order', sortOrder);
        return params.toString();
    }, [filters, sortField, sortOrder]);
    
    const { data: documents, isLoading, error } = useQuery({
        queryKey: ['documents', queryParams],
        queryFn: () => getDocuments(queryParams),
        keepPreviousData: true, // Keep previous data while loading new filtered results
    });

    const createMutation = useMutation({
        mutationFn: createDocument,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['documents'] });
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
            <span className="block sm:inline"> Не удалось загрузить документы.</span>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-medium text-gray-900 mb-1">Документы</h1>
                    <p className="text-sm text-gray-500">Архивные документы и записи</p>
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
                title="Добавить документ"
            >
                <DocumentForm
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
                defaultSortField="title"
                defaultSortOrder="asc"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {documents?.map((doc: GenealogyDocument) => (
                    <div key={doc.id} className="mdc-card p-5 group cursor-pointer">
                        <Link to={`/documents/${doc.id}`} className="block">
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex-1 min-w-0">
                                    <h3 className="text-lg font-medium text-gray-900 leading-tight mb-2 group-hover:text-primary-700 transition-colors line-clamp-2">
                                        {doc.title}
                                    </h3>
                                    <span className="mdc-chip text-xs">
                                        {doc.type}
                                    </span>
                                </div>
                                {doc.date && (
                                    <span className="ml-2 text-xs font-medium text-secondary-600 bg-secondary-50 px-2 py-1 rounded">
                                        {new Date(doc.date).getFullYear()}
                                    </span>
                                )}
                            </div>

                            <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                                {doc.description || 'Описание отсутствует.'}
                            </p>

                            <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                                <span className="text-xs text-gray-500">
                                    {doc.date ? new Date(doc.date).toLocaleDateString('ru-RU') : 'Дата не указана'}
                                </span>
                                <Eye size={16} className="text-primary-500 group-hover:text-primary-700 transition-colors" />
                            </div>
                        </Link>
                    </div>
                ))}
            </div>

            {documents?.length === 0 && (
                <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                    <p className="text-gray-500 text-lg">Документы не найдены.</p>
                </div>
            )}

            <ImportModal
                isOpen={isImportModalOpen}
                onClose={() => setIsImportModalOpen(false)}
                onImport={async (file) => {
                    const result = await importDocuments(file);
                    queryClient.invalidateQueries({ queryKey: ['documents'] });
                    return result;
                }}
                title="Импорт документов из CSV"
            />
        </div>
    );
};

export default DocumentsPage;
