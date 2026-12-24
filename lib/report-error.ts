const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

/** Sends an error to Sentry. The library loads with the first error, so most visitors never get it. */
export async function reportError(error: unknown): Promise<void> {
  if (!dsn) return;
  const { captureException, getClient, init } = await import("@sentry/browser");
  if (!getClient()) {
    init({
      dsn,
      environment: process.env.NODE_ENV,
      dataCollection: {
        userInfo: false,
        cookies: false,
        httpHeaders: false,
        httpBodies: [],
        urlQueryParams: false,
      },
    });
  }
  captureException(error);
}
