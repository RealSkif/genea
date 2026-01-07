import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getVillages, createVillage } from '../api';
import type { Village } from '../types';
import { Plus, Eye, Home } from 'lucide-react';
import Modal from '../components/Modal';
import VillageForm from '../components/VillageForm';

const VillagesPage = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const queryClient = useQueryClient();
    
    const { data: villages, isLoading, error } = useQuery({
        queryKey: ['villages'],
        queryFn: getVillages
    });

    const createMutation = useMutation({
        mutationFn: createVillage,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['villages'] });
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
            <span className="block sm:inline"> Не удалось загрузить поселения.</span>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-medium text-gray-900 mb-1">Поселения</h1>
                    <p className="text-sm text-gray-500">Управление поселениями в архиве</p>
                </div>
                <button 
                    onClick={() => setIsModalOpen(true)}
                    className="mdc-button mdc-button-contained flex items-center gap-2"
                >
                    <Plus size={18} />
                    <span>Добавить</span>
                </button>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Добавить поселение"
            >
                <VillageForm
                    onSubmit={createMutation.mutateAsync}
                    onCancel={() => setIsModalOpen(false)}
                />
            </Modal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {villages?.map((village: Village) => (
                    <div key={village.id} className="mdc-card p-5 group cursor-pointer">
                        <Link to={`/villages/${village.id}`} className="block">
                            <div className="flex items-start gap-3 mb-4">
                                <div className="p-2.5 bg-primary-50 rounded-lg group-hover:bg-primary-100 transition-colors">
                                    <Home className="text-primary-600" size={20} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="text-lg font-medium text-gray-900 leading-tight mb-2 group-hover:text-primary-700 transition-colors">
                                        {village.name}
                                    </h3>
                                    <p className="text-xs text-gray-500">
                                        {new Date(village.created_at).toLocaleDateString('ru-RU', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        })}
                                    </p>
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

            {villages?.length === 0 && (
                <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                    <p className="text-gray-500 text-lg">Поселения не найдены.</p>
                </div>
            )}
        </div>
    );
};

export default VillagesPage;
