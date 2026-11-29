import { http, HttpResponse } from "msw";

import { server } from "./server";
import watchData from "./test-data/testWatchData.json";

const apiUrl = `${import.meta.env.VITE_API}`;

// Records every watch-endpoint request's URL. `respond(request)` returns
// [status, body]; by default the provider list for the requested country.
// Handlers reset after each test (setupTests.js).
export function countWatchRequests(respond) {
  const seen = [];
  server.use(
    http.get(`${apiUrl}/api/movies/:slug/watch/`, ({ request }) => {
      seen.push(request.url);
      const country = new URL(request.url).searchParams.get("country");
      const [status, body] = respond
        ? respond(request)
        : [200, { ...watchData.providers, country }];
      return HttpResponse.json(body, { status });
    })
  );
  return seen;
}
