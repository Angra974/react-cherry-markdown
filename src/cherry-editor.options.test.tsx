import { render, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import CherryEditor, { type CherryEditorType } from "./cherry-editor";

const { constructeur } = vi.hoisted(() => ({ constructeur: vi.fn() }));

// Le mock ne remplace que l'export par défaut : charger le vrai module à la
// collecte évite que sa transformation (2,4 Mo) tombe dans le délai d'un test.
await vi.importActual("cherry-markdown");

// Espionne le constructeur tout en créant la vraie instance : jsdom ne rend pas
// la barre d'outils, donc les options ne sont observables qu'à ce point de passage.
vi.mock("cherry-markdown", async (importOriginal) => {
  const actual = await importOriginal<typeof import("cherry-markdown")>();
  const Reel = (actual as unknown as { default: new (options: unknown) => object }).default;
  return {
    default: vi.fn(function (this: unknown, options: unknown) {
      constructeur(options);
      return new Reel(options);
    }),
  };
});

describe("CherryEditor (options)", () => {
  it("transmet les props au constructeur, une seule fois", async () => {
    const ref = createRef<CherryEditorType>();

    const { container, rerender } = render(
      <CherryEditor ref={ref} value={"# Option"} editor={{ height: "321px" }} />
    );
    await waitFor(() => expect(constructeur).toHaveBeenCalledTimes(1));

    const montage = container.firstElementChild as HTMLElement | null;
    const options = constructeur.mock.calls[0]?.[0] as Record<string, unknown>;
    expect(options.value).toBe("# Option");
    expect(options.editor).toEqual({ height: "321px" });
    expect(options.el).toBe(montage);
    expect(options.id).toBe(montage?.id);
    expect(montage?.id).toMatch(/^react-cherry-editor-/);

    // Les options sont lues au montage : un nouveau `editor` ne recrée pas
    // l'instance d'éditeur.
    rerender(<CherryEditor ref={ref} value={"# Option"} editor={{ height: "222px" }} />);
    await waitFor(() => expect(constructeur).toHaveBeenCalledTimes(1));
  });
});
