import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DecisionGuide } from "./DecisionGuide";

async function answer(
  user: ReturnType<typeof userEvent.setup>,
  question: RegExp,
  value: "Sí" | "No"
) {
  const group = screen.getByRole("group", { name: question });
  await user.click(within(group).getByRole("radio", { name: value }));
}

describe("DecisionGuide", () => {
  it("asks the 3 questions with yes/no options and waits for all answers", async () => {
    const user = userEvent.setup();
    render(<DecisionGuide onShowCategory={vi.fn()} />);

    expect(screen.getAllByRole("group")).toHaveLength(3);
    expect(screen.getByText("0 DE 3 RESPONDIDAS")).toBeTruthy();
    await answer(user, /frontend estático/, "Sí");
    expect(screen.getByText("1 DE 3 RESPONDIDAS")).toBeTruthy();
    expect(screen.queryByRole("heading", { level: 3 })).toBeNull();
  });

  it.each([
    ["Sí", "No", "No", "Jamstack", "Frontend"],
    ["Sí", "Sí", "No", "BaaS", "Backend as a Service"],
    ["No", "Sí", "No", "PaaS", "PaaS"],
    ["Sí", "No", "Sí", "PaaS", "PaaS"]
  ] as const)(
    "static %s, database %s, docker %s recommends %s",
    async (staticOnly, managedDb, docker, label, category) => {
      const user = userEvent.setup();
      const onShowCategory = vi.fn();
      render(<DecisionGuide onShowCategory={onShowCategory} />);

      await answer(user, /frontend estático/, staticOnly);
      await answer(user, /base de datos gestionada/, managedDb);
      await answer(user, /imagen Docker/, docker);

      expect(screen.getByRole("heading", { level: 3, name: label })).toBeTruthy();
      await user.click(screen.getByRole("button", { name: `Ver plataformas ${category}` }));
      expect(onShowCategory).toHaveBeenCalledWith(category);
    }
  );

  it("starts again from zero", async () => {
    const user = userEvent.setup();
    render(<DecisionGuide onShowCategory={vi.fn()} />);
    await answer(user, /frontend estático/, "No");
    await answer(user, /base de datos gestionada/, "No");
    await answer(user, /imagen Docker/, "No");
    await user.click(screen.getByRole("button", { name: "Empezar de nuevo" }));

    expect(screen.getByText("0 DE 3 RESPONDIDAS")).toBeTruthy();
    expect(
      screen.getAllByRole("radio").every((radio) => !(radio as HTMLInputElement).checked)
    ).toBe(true);
  });
});
