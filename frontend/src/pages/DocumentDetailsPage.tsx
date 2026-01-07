import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getDocument, getDocumentVillages, getDocumentPeople } from '../api';
import { Home, Users, ChevronLeft, ChevronRight } from 'lucide-react';

const PEOPLE_PER_PAGE = 12;

const DocumentDetailsPage = () => {
    const { id } = useParams<{ id: string }>();
    const [peoplePage, setPeoplePage] = useState(1);

    const { data: document, isLoading } = useQuery({
        queryKey: ['document', id],
        queryFn: () => getDocument(id!),
        enabled: !!id
    });

    const { data: villages } = useQuery({
        queryKey: ['document-villages', id],
        queryFn: () => getDocumentVillages(id!),
        enabled: !!id
    });

    const { data: people } = useQuery({
        queryKey: ['document-people', id],
        queryFn: () => getDocumentPeople(id!),
        enabled: !!id
    });

    if (isLoading) return <div>Загрузка...</div>;
    if (!document) return <div>Документ не найден</div>;

    const totalPeoplePages = Math.ceil((people?.length || 0) / PEOPLE_PER_PAGE);
    const paginatedPeople = people?.slice((peoplePage - 1) * PEOPLE_PER_PAGE, peoplePage * PEOPLE_PER_PAGE);

    return (
        <div className="space-y-8">
            <div className="space-y-2">
                <div className="flex items-center gap-2 text-gray-500 text-sm">
                    <Link to="/documents" className="hover:text-blue-600">Документы</Link>
                    <span>/</span>
                    <span>{document.title}</span>
                </div>
                <h1 className="text-3xl font-bold text-gray-900">{document.title}</h1>
                <div className="flex items-center gap-4 text-gray-500">
                    <span className="text-blue-600 font-medium">{document.type}</span>
                    <span>•</span>
                    <span>{document.date ? new Date(document.date).toLocaleDateString('ru-RU') : 'Дата неизвестна'}</span>
                </div>
                {document.description && (
                    <p className="text-gray-600 mt-2">{document.description}</p>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Villages Section */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center gap-2 mb-4">
                        <Home className="text-green-600" />
                        <h2 className="text-xl font-semibold">Поселения ({villages?.length || 0})</h2>
                    </div>
                    <div className="space-y-3">
                        {villages?.map(v => (
                            <Link key={v.id} to={`/villages/${v.id}`} className="block p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                                <span className="font-medium text-gray-900">{v.name}</span>
                            </Link>
                        ))}
                        {villages?.length === 0 && <p className="text-gray-500 text-sm">Нет связанных поселений</p>}
                    </div>
                </div>

                {/* People Section with Pagination */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <Users className="text-purple-600" />
                            <h2 className="text-xl font-semibold">Упомянутые лица ({people?.length || 0})</h2>
                        </div>
                        {totalPeoplePages > 1 && (
                            <div className="text-sm text-gray-600">
                                Стр. {peoplePage}/{totalPeoplePages}
                            </div>
                        )}
                    </div>
                    <div className="grid grid-cols-1 gap-3">
                        {paginatedPeople?.map(p => (
                            <Link key={p.id} to={`/people/${p.id}`} className="block p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                                <div className="font-medium text-gray-900">{p.last_name} {p.first_name} {p.middle_name}</div>
                                <div className="text-xs text-gray-500">{p.birth_year ? `р. ${p.birth_year}` : ''}</div>
                            </Link>
                        ))}
                        {people?.length === 0 && <p className="text-gray-500 text-sm">Нет упоминаний о лицах</p>}
                    </div>
                    {totalPeoplePages > 1 && (
                        <div className="flex justify-center gap-2 mt-4">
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

export default DocumentDetailsPage;
