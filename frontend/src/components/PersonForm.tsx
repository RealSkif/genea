import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getPeople } from '../api';
import type { Person } from '../types';

interface PersonFormProps {
    person?: Person;
    onSubmit: (data: Partial<Person>) => Promise<void>;
    onCancel: () => void;
}

const PersonForm = ({ person, onSubmit, onCancel }: PersonFormProps) => {
    const { data: peopleData } = useQuery({ queryKey: ['people'], queryFn: () => getPeople() });
    const people = Array.isArray(peopleData) ? peopleData : [];
    
    const [formData, setFormData] = useState({
        first_name: person?.first_name || '',
        last_name: person?.last_name || '',
        middle_name: person?.middle_name || '',
        birth_year: person?.birth_year?.toString() || '',
        gender: person?.gender || '',
        mother_id: person?.mother_id || '',
        father_id: person?.father_id || '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsSubmitting(true);

        try {
            const data: Partial<Person> = {
                first_name: formData.first_name,
                last_name: formData.last_name,
                middle_name: formData.middle_name || undefined,
                birth_year: formData.birth_year ? parseInt(formData.birth_year) : undefined,
                gender: formData.gender || undefined,
                mother_id: formData.mother_id || undefined,
                father_id: formData.father_id || undefined,
            };

            await onSubmit(data);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Ошибка при сохранении');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-3 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Фамилия *
                    </label>
                    <input
                        type="text"
                        required
                        value={formData.last_name}
                        onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                        className="mdc-input"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Имя *
                    </label>
                    <input
                        type="text"
                        required
                        value={formData.first_name}
                        onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                        className="mdc-input"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Отчество
                    </label>
                    <input
                        type="text"
                        value={formData.middle_name}
                        onChange={(e) => setFormData({ ...formData, middle_name: e.target.value })}
                        className="mdc-input"
                    />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Год рождения
                    </label>
                    <input
                        type="number"
                        value={formData.birth_year}
                        onChange={(e) => setFormData({ ...formData, birth_year: e.target.value })}
                        className="mdc-input"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Пол
                    </label>
                    <select
                        value={formData.gender}
                        onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                        className="mdc-input"
                    >
                        <option value="">Не указан</option>
                        <option value="male">Мужской</option>
                        <option value="female">Женский</option>
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Мать
                    </label>
                    <select
                        value={formData.mother_id}
                        onChange={(e) => setFormData({ ...formData, mother_id: e.target.value })}
                        className="mdc-input"
                    >
                        <option value="">Не указана</option>
                        {(people || []).filter((p: Person) => p.gender === 'female' || !p.gender).map((p: Person) => (
                            <option key={p.id} value={p.id}>
                                {p.last_name} {p.first_name} {p.middle_name || ''}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Отец
                    </label>
                    <select
                        value={formData.father_id}
                        onChange={(e) => setFormData({ ...formData, father_id: e.target.value })}
                        className="mdc-input"
                    >
                        <option value="">Не указан</option>
                        {(people || []).filter((p: Person) => p.gender === 'male' || !p.gender).map((p: Person) => (
                            <option key={p.id} value={p.id}>
                                {p.last_name} {p.first_name} {p.middle_name || ''}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="flex justify-end gap-3 pt-6">
                <button
                    type="button"
                    onClick={onCancel}
                    className="mdc-button mdc-button-text"
                >
                    Отмена
                </button>
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="mdc-button mdc-button-contained disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isSubmitting ? 'Сохранение...' : person ? 'Обновить' : 'Создать'}
                </button>
            </div>
        </form>
    );
};

export default PersonForm;

