import { render, screen, within } from "@testing-library/react";
import type { ReactElement } from "react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { Header } from "./Header";

const MY_SONGS = { label: "My Songs", to: "/songs" };

function renderHeader(header: ReactElement) {
  return render(<MemoryRouter>{header}</MemoryRouter>);
}

function headerElement() {
  return screen.getByRole("heading", { level: 1 }).closest("header");
}

describe("Header", () => {
  it("renders the title as the page heading", () => {
    renderHeader(<Header title="My Songs" />);

    expect(
      screen.getByRole("heading", { level: 1, name: "My Songs" }),
    ).toBeInTheDocument();
  });

  it("offers no way up from a top-level page", () => {
    renderHeader(<Header title="My Songs" />);

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("hides a top-level title on desktop for sighted users only", () => {
    renderHeader(<Header title="My Songs" />);

    expect(headerElement()).toHaveClass("md:sr-only");
    expect(headerElement()).not.toHaveClass("md:hidden");
  });

  it("links up to the parent page from a sub-page", () => {
    renderHeader(<Header parent={MY_SONGS} title="Learning" />);

    expect(
      screen.getByRole("link", { name: "Back to My Songs" }),
    ).toHaveAttribute("href", "/songs");
    expect(
      within(screen.getByRole("navigation", { name: "Breadcrumb" })).getByRole(
        "link",
        { name: "My Songs" },
      ),
    ).toHaveAttribute("href", "/songs");
  });

  it("keeps a sub-page title visible on desktop, since the nav can't name it", () => {
    renderHeader(<Header parent={MY_SONGS} title="Learning" />);

    expect(headerElement()).not.toHaveClass("md:sr-only");
  });

  it("shows the icon inside the heading", () => {
    renderHeader(
      <Header icon={<span data-testid="status-dot" />} title="Learning" />,
    );

    expect(
      within(screen.getByRole("heading", { level: 1 })).getByTestId(
        "status-dot",
      ),
    ).toBeInTheDocument();
  });
});
