import { createFileRoute } from "@tanstack/react-router";

const DEFAULT_BASE_URL = "http://api.kisan.capsley.net/Kisan_Vault_API";

export const Route = createFileRoute("/api/public/kisan-media")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const rawPath = (url.searchParams.get("path") ?? "").trim().replace(/\\/g, "/").replace(/^\/+/, "");
        if (!rawPath || !rawPath.toLowerCase().startsWith("uploads/") || rawPath.includes("..") || /[\r\n]/.test(rawPath)) {
          return new Response("Invalid media path", { status: 400 });
        }
        const baseUrl = (process.env["KISAN_API_BASE_URL"] || DEFAULT_BASE_URL).trim().replace(/\/+$/, "");
        const encoded = rawPath.split("/").map(encodeURIComponent).join("/");
        let upstream = await fetch(`${baseUrl}/${encoded}`, { redirect: "manual" });
        if (!upstream.ok || upstream.status >= 300) {
          upstream = await fetch(`https://kisanvault.com/Kisan_Vault_API/${encoded}`, { redirect: "manual" });
        }
        if (!upstream.ok || upstream.status >= 300) {
          return new Response("Media not found", { status: 404 });
        }
        const contentType = upstream.headers.get("content-type") || "image/jpeg";
        if (!contentType.startsWith("image/") && !contentType.startsWith("video/")) {
          return new Response("Unsupported media type", { status: 415 });
        }
        return new Response(upstream.body, {
          status: 200,
          headers: {
            "Content-Type": contentType,
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});