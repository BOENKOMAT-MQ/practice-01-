export class ApiError extends Error {
  constructor(kind, message, extra = {}) {
    super(message);
    this.kind = kind;
    Object.assign(this, extra);
  }
}

export function createApiClient({ baseUrl, fetchFn = globalThis.fetch }) {
  async function requestJson(path, { query = {}, method = "GET", body = null } = {}) {
    const url = new URL(baseUrl + path);
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
    }

    const options = {
      method,
      headers: { "Accept": "application/json" }
    };

    if (body) {
      options.headers["Content-Type"] = "application/json";
      options.body = body;
    }

    const response = await fetchFn(url.toString(), options);

    if (!response.ok) {
      throw new ApiError("http", `HTTP ${response.status}`, { status: response.status });
    }

    return await response.json();
  }

  return { requestJson };
}