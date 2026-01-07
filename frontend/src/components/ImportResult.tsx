import { CheckCircle, XCircle, X, Download } from 'lucide-react';

interface ImportResultProps {
    result: {
        imported: number;
        failed: number;
        errors: string[];
    };
    onClose: () => void;
    onImportAnother: () => void;
}

const ImportResult = ({ result, onClose, onImportAnother }: ImportResultProps) => {
    const downloadErrorReport = () => {
        const errorText = result.errors.join('\n');
        const blob = new Blob([errorText], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'import-errors.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const total = result.imported + result.failed;
    const successRate = total > 0 ? ((result.imported / total) * 100).toFixed(1) : '0';

    return (
        <div className="space-y-6">
            <div className="text-center">
                {result.failed === 0 ? (
                    <div className="flex flex-col items-center gap-3">
                        <div className="p-3 bg-green-100 rounded-full">
                            <CheckCircle className="text-green-600" size={32} />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900">
                            Импорт завершен успешно!
                        </h3>
                        <p className="text-sm text-gray-600">
                            Импортировано записей: <strong>{result.imported}</strong>
                        </p>
                    </div>
                ) : (
                    <div className="flex flex-col items-center gap-3">
                        <div className="p-3 bg-yellow-100 rounded-full">
                            <XCircle className="text-yellow-600" size={32} />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900">
                            Импорт завершен с ошибками
                        </h3>
                        <p className="text-sm text-gray-600">
                            Импортировано: <strong className="text-green-600">{result.imported}</strong> | 
                            Ошибок: <strong className="text-red-600">{result.failed}</strong>
                        </p>
                        <p className="text-xs text-gray-500">
                            Успешность: {successRate}%
                        </p>
                    </div>
                )}
            </div>

            {result.errors.length > 0 && (
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h4 className="text-sm font-medium text-gray-900">
                            Детали ошибок ({result.errors.length})
                        </h4>
                        <button
                            onClick={downloadErrorReport}
                            className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1"
                        >
                            <Download size={14} />
                            Скачать отчет
                        </button>
                    </div>
                    <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-lg">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50 sticky top-0">
                                <tr>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                                        Ошибка
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {result.errors.map((error, index) => (
                                    <tr key={index} className="hover:bg-gray-50">
                                        <td className="px-4 py-2 text-xs text-gray-700">
                                            {error}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                    onClick={onImportAnother}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                    Импортировать еще
                </button>
                <button
                    onClick={onClose}
                    className="px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                    Закрыть
                </button>
            </div>
        </div>
    );
};

export default ImportResult;

