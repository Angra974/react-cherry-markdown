import { version as reactVersion } from "react";
import { version as reactDomVersion } from "react-dom";
import { describe, expect, it } from "vitest";

// Chaque passe annonce la version qu'elle prétend tester : `REACT_MAJOR=19`
// via `vitest.react19.config.ts`, absent pour la passe de référence.
const attendue = process.env.REACT_MAJOR ?? "18";

// Le montage à hooks (et donc l'absence de deux copies de React) est déjà
// couvert par `cherry-editor*.test.tsx` : ce test ne verrouille que la version,
// pour qu'une passe « React 19 » ne puisse pas tourner sur React 18 en silence.
describe(`passe React ${attendue}`, () => {
  it(`exécute réellement React ${attendue}`, () => {
    expect(reactVersion.split(".")[0]).toBe(attendue);
    expect(reactDomVersion.split(".")[0]).toBe(attendue);
  });
});
