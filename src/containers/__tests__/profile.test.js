import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import "@testing-library/jest-dom";

import { server, http, HttpResponse } from "../../mocks/server";
import { ProfileData } from "../profile";

const account = { uid: "user-uid-1", username: "film-fan", email: "fan@example.com" };
const userUrl = `${import.meta.env.VITE_API}/accounts/user/:uid/`;

function renderProfile() {
  return render(
    <MemoryRouter>
      <ProfileData account={account} handleLogout={() => {}} />
    </MemoryRouter>
  );
}

describe("<ProfileData/>", () => {
  beforeEach(() => {
    server.use(
      http.get(userUrl, ({ params }) =>
        HttpResponse.json({
          uid: params.uid,
          username: "film-fan",
          email: "fan@example.com",
          is_active: true,
          date_joined: "2026-03-04T10:15:00Z",
          last_login: "2026-11-21T09:00:00Z",
        })
      )
    );
  });

  it("shows the profile straight away, with no View Profile button", async () => {
    renderProfile();

    expect(await screen.findByText("fan@example.com")).toBeInTheDocument();
    expect(screen.getByText("film-fan")).toBeInTheDocument();
    expect(screen.getByText("4 March 2026")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /view profile/i })).toBeNull();
    expect(screen.getByRole("button", { name: /log out/i })).toBeInTheDocument();
  });

  it("never shows an invalid joined date", async () => {
    server.use(
      http.get(userUrl, ({ params }) =>
        HttpResponse.json({ uid: params.uid, email: "fan@example.com" })
      )
    );
    renderProfile();

    expect(await screen.findByText("fan@example.com")).toBeInTheDocument();
    expect(screen.queryByText(/NaN|undefined/)).toBeNull();
  });

  it("shows the error when the profile can't be loaded", async () => {
    server.use(
      http.get(userUrl, () =>
        HttpResponse.json({ detail: "Not allowed." }, { status: 403 })
      )
    );
    renderProfile();

    expect(await screen.findByText(/not allowed/i)).toBeInTheDocument();
  });
});
