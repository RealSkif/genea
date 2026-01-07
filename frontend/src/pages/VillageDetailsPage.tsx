import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getVillage, getVillageDocuments, getVillageHouseholds, getVillagePeople } from '../api';
import { Building, FileText, Users, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import VillageMap from '../components/VillageMap';

const PEOPLE_PER_PAGE = 12;

const VillageDetailsPage = () => {
    const { id } = useParams<{ id: string }>();
    const [peoplePage, setPeoplePage] = useState(1);

    const { data: village, isLoading: loadingVillage } = useQuery({
        queryKey: ['village', id],
        queryFn: () => getVillage(id!),
        enabled: !!id
    });

    const { data: documents } = useQuery({
        queryKey: ['village-documents', id],
        queryFn: () => getVillageDocuments(id!),
        enabled: !!id
    });

    const { data: households } = useQuery({
        queryKey: ['village-households', id],
        queryFn: () => getVillageHouseholds(id!),
        enabled: !!id
    });

    const { data: people } = useQuery({
        queryKey: ['village-people', id],
        queryFn: () => getVillagePeople(id!),
        enabled: !!id
    });

    if (loadingVillage) return <div>Загрузка...</div>;
    if (!village) return <div>Поселение не найдено</div>;

    const totalPeoplePages = Math.ceil((people?.length || 0) / PEOPLE_PER_PAGE);
    const paginatedPeople = people?.slice((peoplePage - 1) * PEOPLE_PER_PAGE, peoplePage * PEOPLE_PER_PAGE);

    const hasCoordinates = village.latitude !== null && village.latitude !== undefined &&
        village.longitude !== null && village.longitude !== undefined;

    return (
        <div className="space-y-8">
            <div className="space-y-2">
                <div className="flex items-center gap-2 text-gray-500 text-sm">
                    <Link to="/villages" className="hover:text-blue-600">Поселения</Link>
                    <span>/</span>
                    <span>{village.name}</span>
                </div>
                <h1 className="text-3xl font-bold text-gray-900">{village.name}</h1>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span>Создано: {new Date(village.created_at).toLocaleDateString('ru-RU')}</span>
                    {hasCoordinates && (
                        <>
                            <span>•</span>
                            <div className="flex items-center gap-1">
                                <MapPin size={14} />
                                <span>{village.latitude!.toFixed(4)}, {village.longitude!.toFixed(4)}</span>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Map Section */}
            {hasCoordinates && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                        <MapPin className="text-green-600" />
                        Местоположение
                    </h2>
                    <VillageMap
                        latitude={village.latitude!}
                        longitude={village.longitude!}
                        name={village.name}
                    />
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Households Section */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center gap-2 mb-4">
                        <Building className="text-blue-600" />
                        <h2 className="text-xl font-semibold">Дворы ({households?.length || 0})</h2>
                    </div>
                    <div className="space-y-3">
                        {households?.map(h => (
                            <Link key={h.id} to={`/households/${h.id}`} className="block p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                                <span className="font-medium text-gray-900">Двор № {h.number}</span>
                            </Link>
                        ))}
                        {households?.length === 0 && <p className="text-gray-500 text-sm">Нет связанных дворов</p>}
                    </div>
                </div>

                {/* Documents Section */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center gap-2 mb-4">
                        <FileText className="text-green-600" />
                        <h2 className="text-xl font-semibold">Документы ({documents?.length || 0})</h2>
                    </div>
                    <div className="space-y-3">
                        {documents?.map(d => (
                            <Link key={d.id} to={`/documents/${d.id}`} className="block p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                                <div className="font-medium text-gray-900">{d.title}</div>
                                <div className="text-xs text-gray-500">{d.type} • {new Date(d.date).getFullYear()}</div>
                            </Link>
                        ))}
                        {documents?.length === 0 && <p className="text-gray-500 text-sm">Нет связанных документов</p>}
                    </div>
                </div>

                {/* People Section with Pagination */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 lg:col-span-2">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <Users className="text-purple-600" />
                            <h2 className="text-xl font-semibold">Жители ({people?.length || 0})</h2>
                        </div>
                        {totalPeoplePages > 1 && (
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                <span>Страница {peoplePage} из {totalPeoplePages}</span>
                            </div>
                        )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {paginatedPeople?.map(p => (
                            <Link key={p.id} to={`/people/${p.id}`} className="block p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                                <div className="font-medium text-gray-900">{p.last_name} {p.first_name} {p.middle_name}</div>
                                <div className="text-xs text-gray-500">{p.birth_year ? `р. ${p.birth_year}` : ''}</div>
                            </Link>
                        ))}
                        {people?.length === 0 && <p className="text-gray-500 text-sm">Нет данных о жителях</p>}
                    </div>
                    {totalPeoplePages > 1 && (
                        <div className="flex justify-center gap-2 mt-6">
                            <button
                                onClick={() => setPeoplePage(p => Math.max(1, p - 1))}
                                disabled={peoplePage === 1}
                                className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <ChevronLeft size={20} />
                            </button>
                            <button
                                onClick={() => setPeoplePage(p => Math.min(totalPeoplePages, p + 1))}
                                disabled={peoplePage === totalPeoplePages}
                                className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <ChevronRight size={20} />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default VillageDetailsPage;
