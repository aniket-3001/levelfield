import { Fleet, Transformer } from '@levelfield/contracts';

/** Plain-text failure. `message` never carries stack text, paths or server internals. */
export class ApiError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function messageFor(status: number): string {
  if (status === 404) return 'That item was not found.';
  if (status === 503) return 'The data service is not available right now.';
  return 'The data could not be loaded.';
}

interface Schema<T> {
  safeParse(x: unknown): { success: true; data: T } | { success: false };
}

async function getJson<T>(path: string, schema: Schema<T>, fetchImpl: typeof fetch): Promise<T> {
  let res: Response;
  try {
    res = await fetchImpl(path);
  } catch {
    throw new ApiError('The data service could not be reached.', 0);
  }
  if (!res.ok) throw new ApiError(messageFor(res.status), res.status);
  let body: unknown;
  try {
    body = await res.json();
  } catch {
    throw new ApiError('The data service sent a reply that could not be read.', res.status);
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new ApiError('The data service sent a reply in an unexpected shape.', res.status);
  }
  return parsed.data;
}

export function fetchFleet(fetchImpl: typeof fetch = (...a) => fetch(...a)): Promise<Fleet> {
  return getJson('/v1/fleet', Fleet, fetchImpl);
}

export function fetchTransformer(
  id: string,
  fetchImpl: typeof fetch = (...a) => fetch(...a),
): Promise<Transformer> {
  return getJson(`/v1/transformers/${encodeURIComponent(id)}`, Transformer, fetchImpl);
}
