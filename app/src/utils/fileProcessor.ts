import * as XLSX from 'xlsx';

export interface FileAttachment {
    mimeType: string;
    data: string; // Base64
    fileName: string;
    size: number;
}

// Supported file types
export const SUPPORTED_FILE_TYPES = {
    images: ['image/jpeg', 'image/png', 'image/webp', 'image/heic'],
    documents: ['application/pdf'],
    spreadsheets: ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-excel'],
    data: ['text/csv']
};

export const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB
export const MAX_FILES_PER_MESSAGE = 2;

/**
 * Validate if file type is supported
 */
export const isFileTypeSupported = (mimeType: string): boolean => {
    return Object.values(SUPPORTED_FILE_TYPES).flat().includes(mimeType);
};

/**
 * Convert File to Base64
 */
export const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            const base64 = (reader.result as string).split(',')[1];
            resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
};

/**
 * Process Excel file to CSV text
 */
export const processExcelFile = async (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target?.result as ArrayBuffer);
                const workbook = XLSX.read(data, { type: 'array' });

                // Get first sheet
                const firstSheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[firstSheetName];

                // Convert to CSV
                const csv = XLSX.utils.sheet_to_csv(worksheet);
                resolve(csv);
            } catch (error) {
                reject(error);
            }
        };
        reader.onerror = reject;
        reader.readAsArrayBuffer(file);
    });
};

/**
 * Process file for AI
 */
export const processFileForAI = async (file: File): Promise<FileAttachment | { type: 'text'; content: string }> => {
    // Validate size
    if (file.size > MAX_FILE_SIZE) {
        throw new Error(`File size exceeds ${MAX_FILE_SIZE / 1024 / 1024}MB limit`);
    }

    // Validate type
    if (!isFileTypeSupported(file.type)) {
        throw new Error(`File type ${file.type} is not supported`);
    }

    // Handle Excel files specially (convert to CSV text)
    if (SUPPORTED_FILE_TYPES.spreadsheets.includes(file.type)) {
        const csvContent = await processExcelFile(file);
        return {
            type: 'text',
            content: `Here is the payroll data from the uploaded Excel file "${file.name}":\n\n${csvContent}`
        };
    }

    // Handle CSV files
    if (file.type === 'text/csv') {
        const text = await file.text();
        return {
            type: 'text',
            content: `Here is the payroll data from the uploaded CSV file "${file.name}":\n\n${text}`
        };
    }

    // Handle images and PDFs (send as base64)
    const base64Data = await fileToBase64(file);
    return {
        mimeType: file.type,
        data: base64Data,
        fileName: file.name,
        size: file.size
    };
};

/**
 * Get file type category
 */
export const getFileCategory = (mimeType: string): string => {
    if (SUPPORTED_FILE_TYPES.images.includes(mimeType)) return 'Image';
    if (SUPPORTED_FILE_TYPES.documents.includes(mimeType)) return 'PDF';
    if (SUPPORTED_FILE_TYPES.spreadsheets.includes(mimeType)) return 'Excel';
    if (SUPPORTED_FILE_TYPES.data.includes(mimeType)) return 'CSV';
    return 'File';
};
