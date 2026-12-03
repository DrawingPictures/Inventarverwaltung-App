export async function parseJsonSafe(res: Response) {
    const contentType = res.headers.get('content-type') || '';
    const text = await res.text();

    if(!text) {
        return null;
    }

    if(!contentType.includes('application/json')) {
        throw new Error(`Unerwartete Antwort vom Server (kein JSON): ${text.slice(0, 120)}`);
    }

    return JSON.parse(text);
}