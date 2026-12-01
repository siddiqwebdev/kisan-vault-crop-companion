import { afterEach, describe, expect, it, vi } from "vitest";
import { kisanRequest } from "@/lib/kisan-api/client.server";

describe("Kisan API request timeouts", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("aborts an unresponsive upstream request instead of leaving the page loading", async () => {
    vi.stubEnv("KISAN_API_BASE_URL", "https://example.test/Kisan_Vault_API");
    vi.stubEnv("KISAN_API_USERNAME", "test-user");
    vi.stubEnv("KISAN_API_PASSWORD", "test-password");
    vi.stubGlobal("fetch", vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      if (String(input).includes("/api/token")) {
        return Promise.resolve(new Response(JSON.stringify({ access_token: "test-token", expires_in: 3600 }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }));
      }
      return new Promise<Response>((_resolve, reject) => {
        const signal = init?.signal;
        if (signal?.aborted) reject(new Error("aborted"));
        else signal?.addEventListener("abort", () => reject(new Error("aborted")), { once: true });
      });
    }));

    await expect(kisanRequest("api/Transactions/GetPostsList", { timeoutMs: 10 }))
      .rejects.toThrow("Kisan API request timed out after 1 seconds.");
    expect(vi.mocked(fetch)).toHaveBeenCalledTimes(2);
  });
});
