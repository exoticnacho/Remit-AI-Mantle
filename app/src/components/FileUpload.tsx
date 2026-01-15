import React, { useRef } from 'react';
import { Paperclip, X } from 'lucide-react';
import { MAX_FILES_PER_MESSAGE, getFileCategory } from '../utils/fileProcessor';

interface FileUploadProps {
    attachedFiles: File[];
    onFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onRemoveFile: (index: number) => void;
    uploadError: string | null;
    disabled?: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({
    attachedFiles,
    onFileSelect,
    onRemoveFile,
    uploadError,
    disabled
}) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    return (
        <>
            {/* Hidden file input */}
            <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.pdf,.xlsx,.xls,.csv"
                multiple
                onChange={onFileSelect}
                className="hidden"
                disabled={disabled}
            />

            {/* Upload Error */}
            {uploadError && (
                <div className="absolute bottom-full left-0 right-0 mb-2 px-4">
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm">
                        {uploadError}
                    </div>
                </div>
            )}

            {/* Attached Files Preview */}
            {attachedFiles.length > 0 && (
                <div className="absolute bottom-full left-0 right-0 mb-2 px-4">
                    <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-2">
                        {attachedFiles.map((file, index) => (
                            <div key={index} className="flex items-center gap-2 text-sm">
                                <span className="text-orange-500">📎</span>
                                <span className="flex-1 truncate text-slate-700">
                                    {file.name} ({getFileCategory(file.type)})
                                </span>
                                <button
                                    onClick={() => onRemoveFile(index)}
                                    className="text-slate-400 hover:text-red-500 transition-colors"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Paperclip Button */}
            <button
                onClick={() => fileInputRef.current?.click()}
                disabled={disabled || attachedFiles.length >= MAX_FILES_PER_MESSAGE}
                className="p-3.5 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 hover:scale-110 active:scale-95 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                title="Attach file (Images, PDF, Excel, CSV)"
            >
                <Paperclip size={20} />
            </button>
        </>
    );
};
