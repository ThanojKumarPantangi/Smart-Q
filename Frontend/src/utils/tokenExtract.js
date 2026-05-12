export function extractToken(url) {
    const parts = url.split("/").filter(Boolean);
    return parts[parts.length - 1];
}