import { getStore } from '@netlify/blobs';

const STORE_NAME = 'edumanager-uploads';

function store() {
    return getStore(STORE_NAME);
}

export async function putFile(key, buffer) {
    await store().set(key, buffer);
    return `/api/files/${key}`;
}

export async function getFile(key) {
    return store().get(key, { type: 'arrayBuffer' });
}

export async function deleteFile(key) {
    await store().delete(key);
}

export const ALLOWED_DOC_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'pdf'];
export const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8 MB

export function fileExtension(name) {
    const m = /\.([a-zA-Z0-9]+)$/.exec(name || '');
    return m ? m[1].toLowerCase() : '';
}
