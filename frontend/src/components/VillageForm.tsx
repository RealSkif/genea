import { useState } from 'react';
import type { Village } from '../types';

interface VillageFormProps {
    village?: Village;
    onSubmit: (data: Partial<Village>) => Promise<void>;
    onCancel: () => void;
}

const VillageForm = ({ village, onSubmit, onCancel }: VillageFormProps) => {
    const [formData, setFormData] = useState({
        name: village?.name || '',
        latitude: village?.latitude?.toString() || '',
        longitude: village?.longitude?.toString() || '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsSubmitting(true);

        try {
            const data: Partial<Village> = {
                name: formData.name,
            };

            if (formData.latitude) {
                const lat = parseFloat(formData.latitude);
                if (!isNaN(lat)) data.latitude = lat;
            }

            if (formData.longitude) {
                const lng = parseFloat(formData.longitude);
                if (!isNaN(lng)) data.longitude = lng;
            }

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
                    Название поселения *
                </label>
                <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="mdc-input"
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Широта
                    </label>
                    <input
                        type="number"
                        step="any"
                        value={formData.latitude}
                        onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                        className="mdc-input"
                        placeholder="51.7373"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Долгота
                    </label>
                    <input
                        type="number"
                        step="any"
                        value={formData.longitude}
                        onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                        className="mdc-input"
                        placeholder="36.1873"
                    />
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
                    {isSubmitting ? 'Сохранение...' : village ? 'Обновить' : 'Создать'}
                </button>
            </div>
        </form>
    );
};

export default VillageForm;

