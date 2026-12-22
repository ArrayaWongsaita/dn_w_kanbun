import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fakeApi } from "../../../test/fake-api";
import { renderWithQueries } from "../../../test/render";
import { LoginForm } from "./login-form";

const replace = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));

async function logInWith(password: string) {
  await userEvent.type(screen.getByLabelText("Password"), password);
  await userEvent.click(screen.getByRole("button", { name: "Log in" }));
}

describe("LoginForm", () => {
  beforeEach(() => {
    replace.mockReset();
    window.history.replaceState(null, "", "/login");
  });

  it("opens the boards after logging in", async () => {
    fakeApi({ "POST /api/session": { status: 204 } });
    renderWithQueries(<LoginForm />);

    await logInWith("right");

    expect(replace).toHaveBeenCalledWith("/");
  });

  it("explains a wrong password", async () => {
    fakeApi({
      "POST /api/session": {
        status: 401,
        body: { code: "WRONG_PASSWORD", message: "The password is wrong" },
      },
    });
    renderWithQueries(<LoginForm />);

    await logInWith("wrong");

    expect(await screen.findByRole("alert")).toHaveTextContent("The password is wrong");
    expect(replace).not.toHaveBeenCalled();
  });
});
