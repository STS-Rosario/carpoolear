import dialogs from '../services/dialogs';
import { translateFromComponent } from './componentI18n';
import {
    getDataUrlByteSize,
    getImageUploadMaxBytes,
    getImageUploadSizeErrorKey,
    getImageUploadSizeErrorParams,
    isAllowedImageUpload,
    selectAllowedImageUploads
} from './imageUpload';

export function showImageUploadSizeError(vm, oversized, maxBytes) {
    dialogs.message(
        translateFromComponent(
            vm,
            getImageUploadSizeErrorKey(oversized),
            getImageUploadSizeErrorParams(oversized, maxBytes)
        ),
        { estado: 'error' }
    );
}

export function applyImageUploadSelection(vm, event, files, options = {}) {
    const { files: validFiles, oversized, maxBytes } = selectAllowedImageUploads(files, options);

    if (oversized.length) {
        showImageUploadSizeError(vm, oversized, maxBytes);
        if (event && event.target) {
            event.target.value = '';
        }
        return { files: [], rejected: true };
    }

    return { files: validFiles, rejected: false };
}

export function imageUploadFileKey(file) {
    if (!file) {
        return '';
    }

    return `${file.name || ''}\0${file.size}\0${file.lastModified || 0}`;
}

export function mergeImageUploadFiles(existingFiles, incomingFiles, maxCount) {
    const result = Array.isArray(existingFiles) ? [...existingFiles] : [];
    const keys = new Set(result.map(imageUploadFileKey));

    for (let i = 0; i < (incomingFiles || []).length; i += 1) {
        if (result.length >= maxCount) {
            break;
        }

        const incomingFile = incomingFiles[i];
        const key = imageUploadFileKey(incomingFile);
        if (keys.has(key)) {
            continue;
        }

        keys.add(key);
        result.push(incomingFile);
    }

    return result;
}

export function appendImageUploadSelection(vm, event, existingFiles, incomingFileList, options = {}) {
    const maxCount =
        options.limit != null && Number(options.limit) > 0
            ? Number(options.limit)
            : Number.POSITIVE_INFINITY;
    const existing = Array.isArray(existingFiles) ? existingFiles : [];
    const remaining = maxCount - existing.length;

    if (remaining <= 0) {
        dialogs.message(
            translateFromComponent(vm, 'ticketAdjuntosLimiteAlcanzado', { max: maxCount }),
            { estado: 'error' }
        );
        if (event && event.target) {
            event.target.value = '';
        }

        return { files: existing, rejected: true, added: 0 };
    }

    const validationOptions = { ...options };
    delete validationOptions.limit;

    const { files: validIncoming, oversized, maxBytes } = selectAllowedImageUploads(
        incomingFileList,
        validationOptions
    );

    if (oversized.length) {
        showImageUploadSizeError(vm, oversized, maxBytes);
        if (event && event.target) {
            event.target.value = '';
        }

        return { files: existing, rejected: true, added: 0 };
    }

    const merged = mergeImageUploadFiles(existing, validIncoming, maxCount);
    const added = merged.length - existing.length;
    const incomingAllowedCount = Array.from(incomingFileList || []).filter(isAllowedImageUpload).length;

    if (incomingAllowedCount > added && added > 0) {
        dialogs.message(
            translateFromComponent(vm, 'ticketAdjuntosSoloSeAgregaron', { added, max: maxCount }),
            { estado: 'error' }
        );
    }

    if (event && event.target) {
        event.target.value = '';
    }

    return { files: merged, rejected: false, added };
}

export function rejectOversizedDataUrl(vm, dataUrl, displayName, config) {
    const maxBytes = getImageUploadMaxBytes(config);
    if (getDataUrlByteSize(dataUrl) <= maxBytes) {
        return false;
    }

    showImageUploadSizeError(vm, [{ displayName }], maxBytes);
    return true;
}

export function rejectOversizedFile(vm, file, displayName, config, event) {
    const maxBytes = getImageUploadMaxBytes(config);
    if (!file || file.size <= maxBytes) {
        return false;
    }

    showImageUploadSizeError(vm, [{ displayName: displayName || file.name || '' }], maxBytes);
    if (event && event.target) {
        event.target.value = '';
    }
    return true;
}
