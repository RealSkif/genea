import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getPerson, getPersonVillages, getPersonDocuments } from '../api';
import { Home, FileText } from 'lucide-react';

const PersonDetailsPage = () => {
    const { id } = useParams<{ id: string }>();

    const { data: person, isLoading } = useQuery({
        queryKey: ['person', id],
        queryFn: () => getPerson(id!),
        enabled: !!id
    });

    const { data: villages } = useQuery({
        queryKey: ['person-villages', id],
        queryFn: () => getPersonVillages(id!),
        enabled: !!id
    });

    const { data: documents } = useQuery({
        queryKey: ['person-documents', id],
        queryFn: () => getPersonDocuments(id!),
        enabled: !!id
    });

    if (isLoading) return <div>Загрузка...</div>;
    if (!person) return <div>Человек не найден</div>;

    const fullName = `${person.last_name} ${person.first_name} ${person.middle_name || ''}`.trim();

    return (
        <div className="space-y-8">
            <div className="space-y-2">
                <div className="flex items-center gap-2 text-gray-500 text-sm">
                    <Link to="/people" className="hover:text-blue-600">Люди</Link>
                    <span>/</span>
                    <span>{fullName}</span>
                </div>
                <h1 className="text-3xl font-bold text-gray-900">{fullName}</h1>
                <div className="flex items-center gap-4 text-gray-500">
                    {person.birth_year && <span>Год рождения: {person.birth_year}</span>}
                    {person.gender && <span>•</span>}
                    {person.gender && <span>{person.gender === 'male' ? 'Мужской' : 'Женский'}</span>}
                </div>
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

                {/* Documents Section */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center gap-2 mb-4">
                        <FileText className="text-blue-600" />
                        <h2 className="text-xl font-semibold">Документы ({documents?.length || 0})</h2>
                    </div>
                    <div className="space-y-3">
                        {documents?.map(d => (
                            <Link key={d.id} to={`/documents/${d.id}`} className="block p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                                <div className="font-medium text-gray-900">{d.title}</div>
                                <div className="text-xs text-gray-500">{d.type} • {d.date ? new Date(d.date).getFullYear() : ''}</div>
                            </Link>
                        ))}
                        {documents?.length === 0 && <p className="text-gray-500 text-sm">Нет связанных документов</p>}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PersonDetailsPage;
