import type {DreamCopy} from "@/content/site/after-hours";

export type Session = {index: number; context?: AudioContext};
export function mountDream(root: HTMLElement, options: Session & {
  copy: DreamCopy;
  exit: (soundEnabled: boolean) => void;
  onError: (message: string) => void;
}): () => void;
