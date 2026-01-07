import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getDocumentTypes } from '../api';
import type { GenealogyDocument } from '../types';

interface DocumentFormProps {
    document?: GenealogyDocument;
    onSubmit: (data: Partial<GenealogyDocument>) => Promise<void>;
    onCancel: () => void;
}

const DocumentForm = ({ document, onSubmit, onCancel }: DocumentFormProps) => {
    const { data: documentTypes } = useQuery({
        queryKey: ['document-types'],
        queryFn: () => getDocumentTypes()
    });
    
    const [formData, setFormData] = useState({
        title: document?.title || '',
        type: document?.type || '',
        description: document?.description || '',
        date: document?.date ? document.date.split('T')[0] : '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsSubmitting(true);

        try {
            const data: Partial<GenealogyDocument> = {
                title: formData.title,
                type: formData.type,
                description: formData.description || undefined,
                date: formData.date || undefined,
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
                    Название документа *
                </label>
                <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="mdc-input"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Тип документа *
                </label>
                <select
                    required
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="mdc-input"
                >
                    <option value="">Выберите тип документа</option>
                    {documentTypes?.map((dt) => (
                        <option key={dt.id} value={dt.name}>
                            {dt.name}
                        </option>
                    ))}
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Описание
                </label>
                <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="mdc-input"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Дата
                </label>
                <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="mdc-input"
                />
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
                    {isSubmitting ? 'Сохранение...' : document ? 'Обновить' : 'Создать'}
                </button>
            </div>
        </form>
    );
};

export default DocumentForm;

