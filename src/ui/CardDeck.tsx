import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { copy } from "./copy";
import Glass from "./Glass";

type DeckItem = { id: string; label: string; content: ReactNode };

export default function CardDeck({ items }: { items: readonly DeckItem[] }) {
  const deck = useRef<HTMLDivElement>(null);
  const scrollRun = useRef(0);
  const [active, setActive] = useState(items[1]?.id ?? items[0]?.id ?? "");

  // ponytail: scrollTo on layout offsets, not scrollIntoView, which misreads
  // rotated cards and differs across browsers inside a snap container.
  function centre(id: string) {
    const root = deck.current;
    const card = document.getElementById(id);
    if (!root || !card || !root.contains(card)) return;
    setActive(id);
    // Snap off while we animate: an in-flight snap (Firefox) cancels scrollTo.
    root.style.scrollSnapType = "none";
    const run = ++scrollRun.current;
    const restore = () => {
      root.removeEventListener("scrollend", restore);
      // A newer centre() owns the deck now; re-snapping would cancel it.
      if (run === scrollRun.current) root.style.scrollSnapType = "";
    };
    root.addEventListener("scrollend", restore);
    setTimeout(restore, 1500); // ponytail: fallback where scrollend is missing (Safari)
    root.scrollTo({
      left: card.offsetLeft - (root.clientWidth - card.offsetWidth) / 2,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  }

  // Rotated cards leave gaps where clicks land on the deck itself, so pick the
  // card by x position.
  function centreFromClick(event: MouseEvent<HTMLDivElement>) {
    if (
      (event.target as Element).closest(
        "a, button, input, select, textarea, summary, .leaflet-container",
      )
    )
      return;
    const cards = [
      ...event.currentTarget.querySelectorAll<HTMLElement>(".deck-card"),
    ];
    // Nearest card to the pointer, so taps in gaps (or on a moving deck) count.
    const gap = (card: HTMLElement) => {
      const rect = card.getBoundingClientRect();
      return Math.max(rect.left - event.clientX, event.clientX - rect.right, 0);
    };
    const hit = cards.reduce<HTMLElement | undefined>(
      (best, card) => (!best || gap(card) < gap(best) ? card : best),
      undefined,
    );
    if (hit) centre(hit.id);
  }

  // Header links (#map, #day, #windows) also bring their card to the centre.
  useEffect(() => {
    const onLink = (event: globalThis.MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href^='#']");
      const id = link?.getAttribute("href")?.slice(1);
      // Wait for the browser's own anchor jump, which would cancel ours.
      if (id && items.some((item) => item.id === id))
        requestAnimationFrame(() => centre(id));
    };
    document.addEventListener("click", onLink);
    return () => document.removeEventListener("click", onLink);
  });

  useEffect(() => {
    const root = deck.current;
    if (!root) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      // Layout offsets, not transformed rects (cards rotate while scrolling).
      const centre = root.scrollLeft + root.clientWidth / 2;
      let closestId = "";
      let closestDistance = Number.POSITIVE_INFINITY;
      root.querySelectorAll<HTMLElement>(".deck-card").forEach((card) => {
        const offset = card.offsetLeft + card.offsetWidth / 2 - centre;
        const distance = Math.max(-1, Math.min(1, offset / card.offsetWidth));
        card.style.setProperty("--d", String(distance));
        card.style.setProperty("--ad", String(Math.abs(distance)));
        if (Math.abs(offset) < closestDistance) {
          closestId = card.id;
          closestDistance = Math.abs(offset);
        }
      });
      if (closestId) setActive(closestId);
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
    <div className="deck-shell">
      <div
        ref={deck}
        className="card-deck"
        aria-label={copy.dashboardCards}
        onClick={centreFromClick}
      >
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
      <nav className="deck-pager" aria-label={copy.dashboardCards}>
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-current={active === item.id ? "true" : undefined}
            onClick={() => centre(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
