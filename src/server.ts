import handler, { createServerEntry } from "@tanstack/react-start/server-entry";
import { BASE } from "@/lib/base";

/**
 * Under a folder, the router wants "/thehomies/" and rva.guru only ever sends
 * "/thehomies". Each redirects to its own idea of the address, forever, so the
 * slash gets added here instead of in the browser.
 */
export default createServerEntry({
  fetch(request) {
    const url = new URL(request.url);
    if (BASE !== "/" && `${url.pathname}/` === BASE) {
      url.pathname = BASE;
      return handler.fetch(new Request(url, request));
    }
    return handler.fetch(request);
  },
});
