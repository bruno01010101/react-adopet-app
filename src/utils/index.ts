type httpMethod = 'GET' | 'POST' | 'PUT';

export async function fetchData<T, U = undefined>(
    url: string,
    method: httpMethod = 'GET',
    body?: U,
    headers?: Record<string, string> // record é um tipo genérico que representa um objeto com chaves do tipo string e valores do tipo string, tipo um json.
): Promise<T> {
    const response = await fetch(url, {method, body: body?  JSON.stringify(body): undefined, headers: {
        'Content-Type': 'application/json',
        ...headers
    }});

    if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
    }

    return response.json();
}