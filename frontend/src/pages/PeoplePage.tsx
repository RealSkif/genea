import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getPeople } from '../api';
import type { Person } from '../types';
import { Plus, Eye } from 'lucide-react';

const PeoplePage = () => {
    const { data: people, isLoading, error } = useQuery({
        queryKey: ['people'],
        queryFn: getPeople
    });

    if (isLoading) return (
        <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
    );

    if (error) return (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative" role="alert">
            <strong className="font-bold">Ошибка!</strong>
            <span className="block sm:inline"> Не удалось загрузить людей.</span>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Люди</h1>
                <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow-sm transition-colors duration-200 flex items-center gap-2">
                    <Plus size={20} />
                    <span>Добавить человека</span>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {people?.map((person: Person) => (
                    <div key={person.id} className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200 border border-gray-100 overflow-hidden">
                        <div className="p-6 space-y-4">
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 leading-snug">
                                    {person.last_name} {person.first_name}
                                </h3>
                                {person.middle_name && (
                                    <p className="text-sm text-gray-600 mt-1">{person.middle_name}</p>
                                )}
                            </div>

                            <div className="flex items-center gap-4 text-sm text-gray-500">
                                {person.birth_year && <span>р. {person.birth_year}</span>}
                                {person.gender && <span>•</span>}
                                {person.gender && <span>{person.gender === 'male' ? 'М' : 'Ж'}</span>}
                            </div>

                            <div className="pt-4 border-t border-gray-50">
                                <Link to={`/people/${person.id}`} className="text-blue-600 hover:text-blue-800 font-medium hover:underline inline-flex items-center gap-1">
                                    <Eye size={14} />
                                    Подробнее
                                </Link>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {people?.length === 0 && (
                <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                    <p className="text-gray-500 text-lg">Люди не найдены.</p>
                </div>
            )}
        </div>
    );
};

export default PeoplePage;
