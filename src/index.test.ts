import { describe, expect, it } from "vitest";
import CherryEditor from "./cherry-editor";
import { CherryEditor as DepuisEntree } from "./index";

describe("point d'entrée du paquet", () => {
  it("expose le composant", () => {
    expect(DepuisEntree).toBe(CherryEditor);
  });
});
