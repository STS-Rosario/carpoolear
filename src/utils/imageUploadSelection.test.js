import { describe, expect, it, vi, beforeEach } from 'vitest';
import { DEFAULT_IMAGE_UPLOAD_MAX_BYTES } from './imageUpload';
import { applyImageUploadSelection, appendImageUploadSelection } from './imageUploadSelection';

const dialogs = vi.hoisted(() => ({
    message: vi.fn()
}));

vi.mock('../services/dialogs', () => ({
    default: dialogs
}));

describe('applyImageUploadSelection', () => {
    beforeEach(() => {
        dialogs.message.mockReset();
    });

    it('rejects oversized files, shows an error, and clears the input', () => {
        const valid = new File(['a'], 'valid.jpg', { type: 'image/jpeg' });
        Object.defineProperty(valid, 'size', { value: 100 });
        const tooBig = new File(['b'], 'huge.jpg', { type: 'image/jpeg' });
        Object.defineProperty(tooBig, 'size', { value: DEFAULT_IMAGE_UPLOAD_MAX_BYTES + 1 });
        const input = { value: 'selected' };
        const vm = {
            $t: (key, params) => `${key}:${JSON.stringify(params)}`
        };

        const result = applyImageUploadSelection(vm, { target: input }, [valid, tooBig], {
            limit: 3,
            maxBytes: DEFAULT_IMAGE_UPLOAD_MAX_BYTES
        });

        expect(result).toEqual({ files: [], rejected: true });
        expect(dialogs.message).toHaveBeenCalledWith(
            'imageUploadTooLargeSingle:{"fileLabel":"huge.jpg","maxMb":10}',
            { estado: 'error' }
        );
        expect(input.value).toBe('');
    });

    it('returns valid files when every upload is within the size limit', () => {
        const valid = new File(['a'], 'valid.jpg', { type: 'image/jpeg' });
        Object.defineProperty(valid, 'size', { value: 100 });
        const vm = { $t: (key) => key };

        const result = applyImageUploadSelection(vm, null, [valid], {
            maxBytes: DEFAULT_IMAGE_UPLOAD_MAX_BYTES
        });

        expect(result).toEqual({ files: [valid], rejected: false });
        expect(dialogs.message).not.toHaveBeenCalled();
    });

    it('shows size error when vm has no $t translator', () => {
        const tooBig = new File(['b'], 'huge.jpg', { type: 'image/jpeg' });
        Object.defineProperty(tooBig, 'size', { value: DEFAULT_IMAGE_UPLOAD_MAX_BYTES + 1 });

        applyImageUploadSelection({}, null, [tooBig], {
            maxBytes: DEFAULT_IMAGE_UPLOAD_MAX_BYTES
        });

        expect(dialogs.message).toHaveBeenCalledTimes(1);
        expect(String(dialogs.message.mock.calls[0][0])).not.toContain('undefined');
    });
});

describe('appendImageUploadSelection', () => {
    beforeEach(() => {
        dialogs.message.mockReset();
    });

    function makeJpeg(name, size = 100, lastModified = 1) {
        const file = new File(['a'], name, { type: 'image/jpeg' });
        Object.defineProperty(file, 'size', { value: size });
        Object.defineProperty(file, 'lastModified', { value: lastModified });
        return file;
    }

    it('appends new files to existing selection up to the limit', () => {
        const existing = [makeJpeg('a.jpg', 100, 1)];
        const incoming = [makeJpeg('b.jpg', 100, 2)];
        const vm = { $t: (key) => key };

        const result = appendImageUploadSelection(vm, null, existing, incoming, {
            limit: 6,
            maxBytes: DEFAULT_IMAGE_UPLOAD_MAX_BYTES
        });

        expect(result.rejected).toBe(false);
        expect(result.files).toHaveLength(2);
        expect(result.files[0].name).toBe('a.jpg');
        expect(result.files[1].name).toBe('b.jpg');
    });

    it('keeps existing files when a new batch has oversized files', () => {
        const existing = [makeJpeg('a.jpg')];
        const tooBig = new File(['b'], 'huge.jpg', { type: 'image/jpeg' });
        Object.defineProperty(tooBig, 'size', { value: DEFAULT_IMAGE_UPLOAD_MAX_BYTES + 1 });
        const input = { value: 'x' };
        const vm = { $t: (key, params) => `${key}:${JSON.stringify(params)}` };

        const result = appendImageUploadSelection(
            vm,
            { target: input },
            existing,
            [tooBig],
            { limit: 6, maxBytes: DEFAULT_IMAGE_UPLOAD_MAX_BYTES }
        );

        expect(result.rejected).toBe(true);
        expect(result.files).toEqual(existing);
        expect(input.value).toBe('');
    });

    it('rejects when already at the attachment limit', () => {
        const existing = [makeJpeg('a.jpg'), makeJpeg('b.jpg')];
        const vm = { $t: (key, params) => key };

        const result = appendImageUploadSelection(vm, null, existing, [makeJpeg('c.jpg')], {
            limit: 2,
            maxBytes: DEFAULT_IMAGE_UPLOAD_MAX_BYTES
        });

        expect(result.rejected).toBe(true);
        expect(result.files).toHaveLength(2);
        expect(dialogs.message).toHaveBeenCalledWith('ticketAdjuntosLimiteAlcanzado', { estado: 'error' });
    });
});
