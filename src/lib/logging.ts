export async function withRequestLogging<T extends Response>(
  request: Request,
  event: string,
  handler: () => Promise<T>,
): Promise<T> {
  const startedAt = performance.now();
  const pathname = new URL(request.url).pathname;
  try {
    const response = await handler();
    console.info(JSON.stringify({
      event,
      method: request.method,
      path: pathname,
      status: response.status,
      durationMs: Math.round(performance.now() - startedAt),
    }));
    return response;
  } catch (error) {
    console.error(JSON.stringify({
      event,
      method: request.method,
      path: pathname,
      status: 500,
      durationMs: Math.round(performance.now() - startedAt),
      error: String(error),
    }));
    throw error;
  }
}
