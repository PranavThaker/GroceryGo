import { BASE_URL } from '../api/client';

// Inline placeholder, so a missing image never depends on another website
export const PLACEHOLDER_IMAGE = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="100%" height="100%" fill="#eee"/><text x="50%" y="50%" fill="#888" text-anchor="middle" dominant-baseline="middle">Product</text></svg>'
);

// Accepts a full URL, an uploaded photo, or a path under public/ with or without its extension
export function imageUrl(image) {
    if (!image) return PLACEHOLDER_IMAGE;
    if (/^(https?:|data:)/i.test(image)) return image;
    const path = image.replace(/^\/+/, '');
    if (path.startsWith('uploads/')) return `${BASE_URL}/${path}`;
    return /\.(png|jpe?g|gif|webp|svg)$/i.test(path) ? `/${path}` : `/${path}.png`;
}

export function showPlaceholder(event) {
    event.target.onerror = null;
    event.target.src = PLACEHOLDER_IMAGE;
}
