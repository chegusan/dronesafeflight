import { useEffect, useRef, type ReactNode } from "react";
import { copy } from "./copy";
import Glass from "./Glass";

type DeckItem = { id: string; label: string; content: ReactNode };

export default function CardDeck({ items }: { items: readonly DeckItem[] }) {
  const deck = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = deck.current;
    if (!root) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const box = root.getBoundingClientRect();
      const centre = box.left + box.width / 2;
      root.querySelectorAll<HTMLElement>(".deck-card").forEach((card) => {
        const rect = card.getBoundingClientRect();
        const distance = Math.max(
          -1,
          Math.min(1, (rect.left + rect.width / 2 - centre) / rect.width),
        );
        card.style.setProperty("--d", String(distance));
        card.style.setProperty("--ad", String(Math.abs(distance)));
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    root.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const middle = root.children.item(1) as HTMLElement | null;
    if (middle)
      root.scrollLeft =
        middle.offsetLeft - (root.clientWidth - middle.clientWidth) / 2;
    update();
    return () => {
      root.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={deck} className="card-deck" aria-label={copy.dashboardCards}>
      {items.map((item) => (
        <Glass
          key={item.id}
          id={item.id}
          className="deck-card"
          contentClassName="deck-card-content"
          aria-label={item.label}
        >
          <div className="deck-card-inner">{item.content}</div>
        </Glass>
      ))}
    </div>
  );
}
