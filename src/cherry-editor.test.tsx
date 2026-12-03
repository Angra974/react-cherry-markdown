import { act, render, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import CherryEditor, { type CherryEditorType } from "./cherry-editor";

describe("CherryEditor", () => {
  it("monte cherry-markdown et relie value, la ref et onChange", async () => {
    const onChange = vi.fn();
    const ref = createRef<CherryEditorType>();

    const { container, rerender, unmount } = render(
      <CherryEditor ref={ref} value={"# Bonjour"} onChange={onChange} />
    );

    // Montage : le DOM cherry existe et la ref expose l'instance.
    await waitFor(() => expect(container.querySelector(".cherry")).not.toBeNull());
    await waitFor(() => expect(ref.current).toBeDefined());
    expect(ref.current?.getValue()).toContain("# Bonjour");

    // value → éditeur : une nouvelle valeur est poussée dans l'instance.
    rerender(<CherryEditor ref={ref} value={"# Deux"} onChange={onChange} />);
    await waitFor(() => expect(ref.current?.getValue()).toContain("# Deux"));

    // éditeur → onChange : une mutation de l'instance remonte le Markdown.
    act(() => {
      ref.current?.setValue("# Trois", true);
    });
    await waitFor(() =>
      expect(onChange).toHaveBeenLastCalledWith(expect.stringContaining("# Trois"))
    );

    // Démontage : nettoyage sans erreur, conteneur vidé.
    unmount();
    expect(container.innerHTML).toBe("");
  });
});
