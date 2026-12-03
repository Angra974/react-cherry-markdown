import Cherry from "cherry-markdown";
import type { CherryOptions } from "cherry-markdown/types/cherry";
import "cherry-markdown/dist/cherry-markdown.min.css";
import {
  type CSSProperties,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

export type CherryEditorType = Cherry;

export interface CherryEditorProps extends Omit<CherryOptions, "el" | "id" | "value"> {
  /** Identifiant du noeud de montage. Généré si absent. */
  id?: string;
  /** Contenu Markdown contrôlé : toute nouvelle valeur est poussée dans l'éditeur. */
  value?: string;
  /** Appelé à chaque modification, avec le Markdown courant. */
  onChange?: (markdown: string) => void;
  /** Appelé une fois l'éditeur monté, avec l'instance cherry-markdown. */
  onReady?: (cherry: Cherry) => void;
  className?: string;
  style?: CSSProperties;
}

let instanceCount = 0;

/**
 * Wrapper React de cherry-markdown.
 *
 * Les options de configuration (`engine`, `toolbars`, `externals`…) sont lues
 * au montage : pour changer de configuration, remonter le composant via `key`.
 * Le contenu, lui, reste piloté par `value` / `onChange`, et l'instance est
 * exposée par la ref (`getValue`, `setValue`, `insert`, `destroy`…).
 */
const CherryEditor = forwardRef<Cherry | undefined, CherryEditorProps>(function CherryEditor(
  { id, value = "", onChange, onReady, className, style, ...options },
  ref
) {
  const [generatedId] = useState(() => {
    instanceCount += 1;
    return `react-cherry-editor-${instanceCount}`;
  });
  const editorId = id ?? generatedId;
  const containerRef = useRef<HTMLDivElement>(null);
  const [instance, setInstance] = useState<Cherry>();
  const onChangeRef = useRef(onChange);
  const onReadyRef = useRef(onReady);
  const initialOptionsRef = useRef(options);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  // `value` et les options ne sont lus qu'à la création d'une instance ; les
  // changements de `value` sont poussés par l'effet de synchronisation.
  // biome-ignore lint/correctness/useExhaustiveDependencies: lecture au montage uniquement
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const cherry = new Cherry({
      ...initialOptionsRef.current,
      el: container,
      id: editorId,
      value,
    });

    // `cherry.on("afterChange", …)` transmet (markdownText, html).
    const handleAfterChange = (markdownText?: string) => {
      onChangeRef.current?.(markdownText ?? cherry.getValue());
    };

    cherry.on("afterChange", handleAfterChange);
    setInstance(cherry);
    onReadyRef.current?.(cherry);

    return () => {
      // Le moteur peut avoir un rendu asynchrone en attente : l'annuler évite
      // qu'il s'exécute sur un éditeur détruit. Les écouteurs sont détachés
      // par destroy() via $event.clearAll().
      if (cherry.engine.timer) clearTimeout(cherry.engine.timer);
      cherry.destroy();
      setInstance(undefined);
      // StrictMode remonte l'effet sur le même noeud : on repart d'un conteneur
      // vide pour que la nouvelle instance ne trouve pas le DOM de l'ancienne.
      container.innerHTML = "";
    };
  }, [editorId]);

  // La source de vérité est le contenu réel de l'éditeur : comparer à une
  // valeur mémorisée laissait l'éditeur désynchronisé quand `setValue` visait
  // une instance déjà détruite (changement d'`id`).
  useEffect(() => {
    if (!instance) return;
    if (instance.getValue() !== value) instance.setValue(value, true);
  }, [value, instance]);

  useImperativeHandle(ref, () => instance, [instance]);

  return <div id={editorId} ref={containerRef} className={className} style={style} />;
});

CherryEditor.displayName = "CherryEditor";

export default CherryEditor;
