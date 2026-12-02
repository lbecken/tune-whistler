import { useEffect, useState } from 'react';

let show: ((text: string) => void) | null = null;

/** Shows a short message at the bottom of the screen. */
export function toast(text: string): void {
  show?.(text);
}

export function ToastHost() {
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    let timer = 0;
    show = (t) => {
      setText(t);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setText(null), 2600);
    };
    return () => {
      show = null;
      window.clearTimeout(timer);
    };
  }, []);
  return text ? (
    <div className="toast" role="status">
      {text}
    </div>
  ) : null;
}
