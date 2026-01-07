import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getHousehold, getHouseholdPeople } from '../api';
import { Users, Home } from 'lucide-react';

const HouseholdDetailsPage = () => {
    const { id } = useParams<{ id: string }>();

    const { data: household, isLoading } = useQuery({
        queryKey: ['household', id],
        queryFn: () => getHousehold(id!),
        enabled: !!id
    });

    const { data: people } = useQuery({
        queryKey: ['household-people', id],
        queryFn: () => getHouseholdPeople(id!),
        enabled: !!id
    });

    if (isLoading) return <div>Загрузка...</div>;
    if (!household) return <div>Двор не найден</div>;

    return (
        <div className="space-y-8">
            <div className="space-y-2">
                <div className="flex items-center gap-2 text-gray-500 text-sm">
                    <Link to="/households" className="hover:text-blue-600">Дворы</Link>
                    <span>/</span>
                    <span>Двор № {household.number}</span>
                </div>
                <h1 className="text-3xl font-bold text-gray-900">Двор № {household.number}</h1>
                <p className="text-gray-500">Создан: {new Date(household.created_at).toLocaleDateString('ru-RU')}</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-center gap-2 mb-4">
                    <Users className="text-purple-600" />
                    <h2 className="text-xl font-semibold">Жители ({people?.length || 0})</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {people?.map(p => (
                        <Link key={p.id} to={`/people/${p.id}`} className="block p-4 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                            <div className="font-medium text-gray-900">{p.last_name} {p.first_name} {p.middle_name}</div>
                            <div className="text-xs text-gray-500 mt-1">{p.birth_year ? `р. ${p.birth_year}` : ''} • {p.gender === 'male' ? 'М' : 'Ж'}</div>
                        </Link>
                    ))}
                    {people?.length === 0 && <p className="text-gray-500 text-sm">Нет данных о жителях</p>}
                </div>
            </div>
        </div>
    );
};

export default HouseholdDetailsPage;
