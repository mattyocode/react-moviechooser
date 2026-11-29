import { server, http, HttpResponse } from "../../mocks/server";
import { client } from "../axios-refresh";

describe("client", () => {
  it("rejects with the error message when a request gets no response", async () => {
    server.use(
      http.get(`${import.meta.env.VITE_API}/api/unreachable/`, () =>
        HttpResponse.error()
      )
    );

    await expect(client.get("api/unreachable/")).rejects.toMatch(
      /network error/i
    );
  });
});
