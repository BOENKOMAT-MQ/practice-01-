export class ApiError extends Error {
  constructor(kind, message, extra = {}) {
    super(message);
    this.kind = kind;
    Object.assign(this, extra);
  }
}

export function createApiClient({ baseUrl, fetchFn = globalThis.fetch }) {
  async function requestJson(path, { query = {} } = {}) {
    const url = new URL(baseUrl + path);
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
    }

    const response = await fetchFn(url.toString(), { headers: { Accept: "application/json" } });

    if (!response.ok) {
      throw new ApiError("http", `HTTP ${response.status}`, { status: response.status });
    }

    return await response.json();
  }

  return { requestJson };
}