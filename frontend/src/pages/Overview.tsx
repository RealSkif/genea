import { useQuery } from '@tanstack/react-query';
import { getVillages } from '../api';
import AllVillagesMap from '../components/AllVillagesMap';
import { Home, Users, FileText, Building2 } from 'lucide-react';

const Overview = () => {
    const { data: villages, isLoading } = useQuery({
        queryKey: ['villages'],
        queryFn: getVillages
    });

    if (isLoading) return (
        <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
    );

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Обзор</h1>
                <p className="text-gray-600">Генеалогический архив</p>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-green-100 rounded-lg">
                            <Home className="text-green-600" size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Поселений</p>
                            <p className="text-2xl font-bold text-gray-900">{villages?.length || 0}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-100 rounded-lg">
                            <Building2 className="text-blue-600" size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Дворов</p>
                            <p className="text-2xl font-bold text-gray-900">25</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-purple-100 rounded-lg">
                            <Users className="text-purple-600" size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Людей</p>
                            <p className="text-2xl font-bold text-gray-900">100</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-amber-100 rounded-lg">
                            <FileText className="text-amber-600" size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Документов</p>
                            <p className="text-2xl font-bold text-gray-900">5</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Map */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-xl font-semibold mb-4">Карта поселений</h2>
                {villages && <AllVillagesMap villages={villages} />}
            </div>
        </div>
    );
};

export default Overview;
