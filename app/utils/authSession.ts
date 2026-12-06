let sessionRequestQueue: Promise<void> = Promise.resolve();

function queueSessionRequest(request: () => Promise<void>): Promise<void> {
  const result = sessionRequestQueue.then(request);
  sessionRequestQueue = result.catch(() => undefined);
  return result;
}

async function getResponseError(response: Response, fallback: string): Promise<string> {
  try {
    const body: unknown = await response.json();
    if (
      typeof body === "object"
      && body !== null
      && "error" in body
      && typeof body.error === "string"
    ) {
      return body.error;
    }
  } catch {
    return fallback;
  }

  return fallback;
}

export function createAuthSession(idToken: string): Promise<void> {
  
  return queueSessionRequest(async () => {
    const response = await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    });

    if (!response.ok) {
      throw new Error(
        await getResponseError(response, "Unable to establish a secure session."),
      );
    }
  });
}

export function clearAuthSession(): Promise<void> {
  return queueSessionRequest(async () => {
    const response = await fetch("/api/auth/session", { method: "DELETE" });

    if (!response.ok) {
      throw new Error("Unable to clear the secure session.");
    }
  });
}
