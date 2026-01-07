import { useQuery } from '@tanstack/react-query';
import { getVillages, getHouseholds, getPeople, getDocuments } from '../api';
import AllVillagesMap from '../components/AllVillagesMap';
import { Home, Users, FileText, Building2, Archive } from 'lucide-react';

const Overview = () => {
    const { data: villages, isLoading: villagesLoading } = useQuery({
        queryKey: ['villages', 'overview'], // Unique key to avoid conflicts with filtered queries
        queryFn: () => getVillages(),
        staleTime: 5 * 60 * 1000, // 5 minutes - don't refetch too often
        refetchOnWindowFocus: false,
    });
    
    const { data: households } = useQuery({
        queryKey: ['households'],
        queryFn: () => getHouseholds()
    });
    
    const { data: people } = useQuery({
        queryKey: ['people'],
        queryFn: () => getPeople()
    });
    
    const { data: documents } = useQuery({
        queryKey: ['documents'],
        queryFn: () => getDocuments()
    });

    if (villagesLoading) return (
        <div className="flex justify-center items-center h-64">
            <div className="flex flex-col items-center gap-3">
                <div className="animate-spin rounded-full h-10 w-10 border-2 border-primary-200 border-t-primary-500"></div>
                <p className="text-sm text-gray-500">Загрузка данных...</p>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-medium text-gray-900 mb-2">Обзор архива</h1>
                <p className="text-gray-600 text-sm">Генеалогический архив - статистика и карта поселений</p>
            </div>

            {/* Statistics Cards - Material Design */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="mdc-card p-5">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-primary-50 rounded-lg">
                            <Home className="text-primary-600" size={24} />
                        </div>
                        <div className="flex-1">
                            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Поселений</p>
                            <p className="text-2xl font-medium text-gray-900">{villages?.length || 0}</p>
                        </div>
                    </div>
                </div>

                <div className="mdc-card p-5">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-secondary-50 rounded-lg">
                            <Building2 className="text-secondary-600" size={24} />
                        </div>
                        <div className="flex-1">
                            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Дворов</p>
                            <p className="text-2xl font-medium text-gray-900">{households?.length || 0}</p>
                        </div>
                    </div>
                </div>

                <div className="mdc-card p-5">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-accent-50 rounded-lg">
                            <Users className="text-accent-600" size={24} />
                        </div>
                        <div className="flex-1">
                            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Людей</p>
                            <p className="text-2xl font-medium text-gray-900">{people?.length || 0}</p>
                        </div>
                    </div>
                </div>

                <div className="mdc-card p-5">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-primary-100 rounded-lg">
                            <Archive className="text-primary-700" size={24} />
                        </div>
                        <div className="flex-1">
                            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Документов</p>
                            <p className="text-2xl font-medium text-gray-900">{documents?.length || 0}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Map - Material Design Card */}
            <div className="mdc-card p-6">
                <div className="flex items-center gap-3 mb-5">
                    <div className="p-2 bg-primary-50 rounded-lg">
                        <Home className="text-primary-600" size={20} />
                    </div>
                    <h2 className="text-xl font-medium text-gray-900">Карта поселений</h2>
                </div>
                {villages && <AllVillagesMap villages={villages} />}
            </div>
        </div>
    );
};

export default Overview;
