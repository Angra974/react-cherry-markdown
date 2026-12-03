import { act, render, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import CherryEditor, { type CherryEditorType } from "./cherry-editor";

interface FauxEditeur {
  options: Record<string, unknown>;
  valeur: string;
  ecouteurs: Record<string, (markdownText?: string) => void>;
  engine: { timer: number };
  detruit: boolean;
  getValue: () => string;
  setValue: (markdown: string) => void;
  destroy: () => void;
}

const etat = vi.hoisted(() => ({
  editeurs: [] as FauxEditeur[],
}));

// Moteur factice : il permet de déclencher un `afterChange` sans payload, ce
// qu'un vrai cherry-markdown ne produit pas depuis l'interface.
vi.mock("cherry-markdown", () => {
  class FauxCherry implements FauxEditeur {
    options: Record<string, unknown>;
    valeur: string;
    ecouteurs: Record<string, (markdownText?: string) => void> = {};
    engine = { timer: 0 };
    detruit = false;

    constructor(options: Record<string, unknown>) {
      this.options = options;
      this.valeur = typeof options.value === "string" ? options.value : "";
      etat.editeurs.push(this);
    }

    getValue() {
      return this.valeur;
    }

    setValue(markdown: string) {
      this.valeur = markdown;
    }

    on(nom: string, ecouteur: (markdownText?: string) => void) {
      this.ecouteurs[nom] = ecouteur;
    }

    destroy() {
      this.detruit = true;
    }
  }

  return { default: FauxCherry };
});

const dernierEditeur = () => etat.editeurs[etat.editeurs.length - 1];

describe("CherryEditor (rappels du moteur)", () => {
  it("replie sur getValue() quand afterChange arrive sans payload", async () => {
    const onChange = vi.fn();
    const ref = createRef<CherryEditorType>();

    render(<CherryEditor ref={ref} value={"# Sans payload"} onChange={onChange} />);
    await waitFor(() => expect(etat.editeurs).toHaveLength(1));

    act(() => dernierEditeur().ecouteurs.afterChange?.());
    expect(onChange).toHaveBeenLastCalledWith("# Sans payload");

    act(() => dernierEditeur().ecouteurs.afterChange?.("## Avec payload"));
    expect(onChange).toHaveBeenLastCalledWith("## Avec payload");
  });

  it("appelle onReady avec l'instance et détruit l'éditeur au démontage", async () => {
    const onReady = vi.fn();
    const editeursAvant = etat.editeurs.length;

    const { unmount } = render(<CherryEditor onReady={onReady} />);
    await waitFor(() => expect(etat.editeurs).toHaveLength(editeursAvant + 1));

    const editeur = dernierEditeur();
    // `value` par défaut : chaîne vide.
    expect(editeur.options.value).toBe("");
    expect(onReady).toHaveBeenCalledTimes(1);
    expect(onReady).toHaveBeenCalledWith(editeur);

    // Sans `onChange`, un afterChange ne doit rien casser.
    expect(() => act(() => editeur.ecouteurs.afterChange?.("sans rappel"))).not.toThrow();

    unmount();
    expect(editeur.detruit).toBe(true);
  });

  it("ne crée rien si le démontage précède la fin de l'import du moteur", async () => {
    const editeursAvant = etat.editeurs.length;

    const { unmount } = render(<CherryEditor value={"# Jamais monté"} />);
    unmount();

    await act(async () => {
      await Promise.resolve();
    });

    expect(etat.editeurs).toHaveLength(editeursAvant);
  });
});
