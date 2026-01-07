import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getVillages } from '../api';
import type { Household, Village } from '../types';

interface HouseholdFormProps {
    household?: Household;
    onSubmit: (data: Partial<Household>) => Promise<void>;
    onCancel: () => void;
}

const HouseholdForm = ({ household, onSubmit, onCancel }: HouseholdFormProps) => {
    const { data: villages } = useQuery({ queryKey: ['villages'], queryFn: () => getVillages() });
    
    const [formData, setFormData] = useState({
        number: household?.number || '',
        village_id: household?.village_id || '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsSubmitting(true);

        try {
            if (!formData.village_id) {
                setError('Необходимо выбрать поселение');
                setIsSubmitting(false);
                return;
            }

            const data: Partial<Household> = {
                number: formData.number,
                village_id: formData.village_id,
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

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Номер двора *
                </label>
                <input
                    type="text"
                    required
                    value={formData.number}
                    onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                    className="mdc-input"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Поселение *
                </label>
                <select
                    required
                    value={formData.village_id}
                    onChange={(e) => setFormData({ ...formData, village_id: e.target.value })}
                    className="mdc-input"
                >
                    <option value="">Выберите поселение</option>
                    {(villages || []).map((v: Village) => (
                        <option key={v.id} value={v.id}>
                            {v.name}
                        </option>
                    ))}
                </select>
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
                    {isSubmitting ? 'Сохранение...' : household ? 'Обновить' : 'Создать'}
                </button>
            </div>
        </form>
    );
};

export default HouseholdForm;

