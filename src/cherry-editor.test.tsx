import { act, render, waitFor } from "@testing-library/react";
import { StrictMode, createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import CherryEditor, { type CherryEditorType } from "./cherry-editor";

const nbEditeurs = (container: HTMLElement) => container.querySelectorAll(".cherry").length;

describe("CherryEditor", () => {
  it("monte cherry-markdown et relie value, la ref et onChange", async () => {
    const onChange = vi.fn();
    const ref = createRef<CherryEditorType>();

    const { container, rerender, unmount } = render(
      <CherryEditor ref={ref} value={"# Bonjour"} onChange={onChange} />
    );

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

    unmount();
    expect(container.innerHTML).toBe("");
  });

  it("survit au double montage de StrictMode sans doubler l'éditeur", async () => {
    const onChange = vi.fn();
    const ref = createRef<CherryEditorType>();

    const { container, unmount } = render(
      <StrictMode>
        <CherryEditor ref={ref} value={"# Strict"} onChange={onChange} />
      </StrictMode>
    );

    await waitFor(() => expect(ref.current).toBeDefined());
    expect(nbEditeurs(container)).toBe(1);
    expect(ref.current?.getValue()).toContain("# Strict");

    act(() => {
      ref.current?.setValue("# Strict remonté", true);
    });
    await waitFor(() =>
      expect(onChange).toHaveBeenLastCalledWith(expect.stringContaining("# Strict remonté"))
    );
    expect(nbEditeurs(container)).toBe(1);

    unmount();
    expect(container.innerHTML).toBe("");
  });

  it("remonte l'éditeur quand id change et resynchronise value", async () => {
    const ref = createRef<CherryEditorType>();

    const { container, rerender } = render(<CherryEditor ref={ref} id="un" value={"# A"} />);
    await waitFor(() => expect(container.querySelector("#un .cherry")).not.toBeNull());

    rerender(<CherryEditor ref={ref} id="deux" value={"# B"} />);

    await waitFor(() => expect(container.querySelector("#deux .cherry")).not.toBeNull());
    expect(container.querySelector("#un")).toBeNull();
    expect(nbEditeurs(container)).toBe(1);
    await waitFor(() => expect(ref.current?.getValue()).toContain("# B"));
  });

  it("isole deux instances montées ensemble", async () => {
    const refA = createRef<CherryEditorType>();
    const refB = createRef<CherryEditorType>();
    const onChangeA = vi.fn();
    const onChangeB = vi.fn();

    const { container, unmount } = render(
      <>
        <CherryEditor ref={refA} value={"# A"} onChange={onChangeA} />
        <CherryEditor ref={refB} value={"# B"} onChange={onChangeB} />
      </>
    );

    await waitFor(() => expect(refA.current).toBeDefined());
    await waitFor(() => expect(refB.current).toBeDefined());
    expect(nbEditeurs(container)).toBe(2);
    expect(refA.current).not.toBe(refB.current);
    expect(refA.current?.getValue()).toContain("# A");
    expect(refB.current?.getValue()).toContain("# B");

    const ids = [...container.querySelectorAll<HTMLElement>("[id^='react-cherry-editor']")].map(
      (el) => el.id
    );
    expect(new Set(ids).size).toBe(2);

    act(() => {
      refA.current?.setValue("# A modifié", true);
    });
    await waitFor(() =>
      expect(onChangeA).toHaveBeenLastCalledWith(expect.stringContaining("# A modifié"))
    );
    expect(onChangeB).not.toHaveBeenCalled();

    unmount();
    expect(container.innerHTML).toBe("");
  });

  it("remonte une mutation faite par l'API de l'instance", async () => {
    const onChange = vi.fn();
    const ref = createRef<CherryEditorType>();

    render(<CherryEditor ref={ref} value={"# Base"} onChange={onChange} />);
    await waitFor(() => expect(ref.current).toBeDefined());

    act(() => {
      ref.current?.insert("Ajout");
    });

    await waitFor(() => expect(onChange).toHaveBeenCalled());
    expect(onChange.mock.lastCall?.[0]).toContain("Ajout");
  });
});
