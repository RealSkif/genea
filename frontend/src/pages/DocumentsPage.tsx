import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getDocuments } from '../api';
import type { GenealogyDocument } from '../types';
import { Plus, Eye } from 'lucide-react';

const DocumentsPage = () => {
    const { data: documents, isLoading, error } = useQuery({
        queryKey: ['documents'],
        queryFn: getDocuments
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
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Документы</h1>
                <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow-sm transition-colors duration-200 flex items-center gap-2">
                    <Plus size={20} />
                    <span>Добавить документ</span>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {documents?.map((doc: GenealogyDocument) => (
                    <div key={doc.id} className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200 border border-gray-100 overflow-hidden">
                        <div className="p-6 space-y-4">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 leading-snug">{doc.title}</h3>
                                    <p className="text-sm text-blue-600 font-medium mt-1">{doc.type}</p>
                                </div>
                                <span className="bg-gray-100 text-gray-600 text-xs px-2.5 py-1 rounded-full font-medium">
                                    {doc.date ? new Date(doc.date).getFullYear() : 'N/A'}
                                </span>
                            </div>

                            <p className="text-gray-600 text-sm line-clamp-3">
                                {doc.description || 'Описание отсутствует.'}
                            </p>

                            <div className="pt-4 border-t border-gray-50 flex justify-between items-center text-sm text-gray-500">
                                <span>{doc.date ? new Date(doc.date).toLocaleDateString('ru-RU') : 'Дата не указана'}</span>
                                <Link to={`/documents/${doc.id}`} className="text-blue-600 hover:text-blue-800 font-medium hover:underline inline-flex items-center gap-1">
                                    <Eye size={14} />
                                    Подробнее
                                </Link>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {documents?.length === 0 && (
                <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                    <p className="text-gray-500 text-lg">Документы не найдены.</p>
                </div>
            )}
        </div>
    );
};

export default DocumentsPage;
