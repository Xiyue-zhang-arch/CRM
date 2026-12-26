"use client";
import { useEffect, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import { Bookmark, Check, ChevronRight, Copy, Heart, Moon, Sun, Trash2, X } from "lucide-react";
import { operatingTaskLabel } from "@/lib/ai/agents/operating-copy";
import { useTheme } from "@/lib/theme";
import s from "./WorkbenchGlass.module.css";

function motion() {
  return !window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
}

export function WorkbenchTheme() {
  const { toggle, resolvedTheme } = useTheme();
  return (
    <button
      type="button"
      className={s.theme}
      aria-label="切换明暗主题"
      title="切换明暗主题"
      onClick={(e) => {
        if (!document.startViewTransition || !motion()) {
          toggle();
          return;
        }
        const r = e.currentTarget.getBoundingClientRect(),
          x = r.left + r.width / 2,
          y = r.top + r.height / 2;
        const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        const view = document.startViewTransition(() => flushSync(toggle));
        void view.ready
          .then(() =>
            document.documentElement.animate(
              {
                clipPath: [
                  "circle(0px at " + x + "px " + y + "px)",
                  "circle(" + radius + "px at " + x + "px " + y + "px)",
                ],
              },
              {
                pseudoElement: "::view-transition-new(root)",
                duration: 510,
                easing: "cubic-bezier(.22,.72,.32,1)",
              },
            ),
          )
          .catch(() => {});
      }}
    >
      {resolvedTheme === "dark" ? <Moon size={17} /> : <Sun size={17} />}
    </button>
  );
}

export type SavedRun = { id: string; task: string };
function HoldClear({ clear }: { clear: () => void }) {
  const [phase, setPhase] = useState<"idle" | "holding" | "done">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stop = () => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
      setPhase("idle");
    }
  };
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  function start() {
    if (timer.current || phase === "done") return;
    setPhase("holding");
    timer.current = setTimeout(() => {
      timer.current = null;
      setPhase("done");
      clear();
      navigator.vibrate?.(16);
    }, 1000);
  }
  return (
    <button
      type="button"
      className={s.hold}
      data-phase={phase}
      disabled={phase === "done"}
      onPointerDown={(e) => {
        if (e.button !== 0 || !e.isPrimary) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        start();
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onLostPointerCapture={stop}
      onBlur={stop}
      onKeyDown={(e) => {
        if ([" ", "Enter"].includes(e.key)) {
          e.preventDefault();
          if (!e.repeat) start();
        }
      }}
      onKeyUp={(e) => {
        if ([" ", "Enter"].includes(e.key)) stop();
      }}
    >
      <svg aria-hidden="true">
        <rect x="1" y="1" width="99%" height="94%" rx="15" pathLength="100" />
      </svg>
      {phase === "done" ? (
        <>
          <Check size={15} />
          已清空
        </>
      ) : (
        <>
          <Trash2 size={15} />
          长按清空本页收藏
        </>
      )}
    </button>
  );
}
export function SavedShelf({
  saved,
  clear,
  open,
  anchor,
  disabled,
}: {
  saved: SavedRun[];
  clear: () => void;
  open: (id: string) => void;
  anchor: RefObject<HTMLButtonElement | null>;
  disabled: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [cleared, setCleared] = useState(false);
  return (
    <>
      <button
        className={s.shelf}
        type="button"
        title="本页收藏"
        aria-label={"本页收藏 " + saved.length}
        ref={anchor}
        onClick={() => {
          setCleared(false);
          dialog.current?.showModal();
        }}
      >
        <Bookmark size={16} />
        <span key={saved.length}>{saved.length}</span>
      </button>
      <dialog
        className={s.saved}
        ref={dialog}
        onClose={() => setCleared(false)}
        aria-label="本页收藏"
      >
        <div>
          <h3>本页收藏</h3>
          <button type="button" aria-label="关闭收藏" onClick={() => dialog.current?.close()}>
            <X size={17} />
          </button>
        </div>
        <p>仅在当前页面保留，刷新后清空。</p>
        {saved.map((r) => (
          <button
            type="button"
            className={s.item}
            key={r.id}
            disabled={disabled}
            onClick={() => {
              dialog.current?.close();
              open(r.id);
            }}
          >
            {operatingTaskLabel(r.task)}
          </button>
        ))}
        {saved.length || cleared ? (
          <HoldClear
            clear={() => {
              clear();
              setCleared(true);
            }}
          />
        ) : (
          <p>点击回复下方的收藏图标，即可在这里查看。</p>
        )}
      </dialog>
    </>
  );
}

function ReadSlider({ read, mark }: { read: boolean; mark: () => void }) {
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const reset = () => {
    setDragging(false);
    setProgress(0);
  };
  const value = read ? 100 : progress;
  return (
    <div className={s.slider} data-dragging={dragging} data-done={read}>
      <i style={{ width: value + "%" }} />
      <span>{read ? "已读" : "滑动标已读"}</span>
      <b style={{ left: "calc(" + value + "% - " + value * 0.3 + "px)" }}>
        {read ? <Check size={14} /> : <ChevronRight size={15} />}
      </b>
      <input
        type="range"
        aria-label="滑动标记本页已读"
        min="0"
        max="100"
        value={value}
        disabled={read}
        onChange={(e) => setProgress(+e.target.value)}
        onPointerDown={() => setDragging(true)}
        onPointerCancel={reset}
        onBlur={reset}
        onPointerUp={(e) => {
          if (+e.currentTarget.value >= 98) mark();
          reset();
        }}
        onKeyDown={(e) => {
          if (["End", "Enter", " "].includes(e.key)) {
            e.preventDefault();
            mark();
          } else if (e.key === "Escape") reset();
        }}
        onKeyUp={(e) => {
          if (+e.currentTarget.value === 100) mark();
        }}
      />
    </div>
  );
}

export function ReplyActions({
  text,
  anchor,
  saved,
  liked,
  read,
  onSave,
  onLike,
  onRead,
}: {
  text: string;
  anchor: RefObject<HTMLButtonElement | null>;
  saved: boolean;
  liked: boolean;
  read: boolean;
  onSave: () => void;
  onLike: () => void;
  onRead: () => void;
}) {
  const [copy, setCopy] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  return (
    <div className={s.actions}>
      <button
        type="button"
        title="有帮助"
        aria-label="有帮助"
        aria-pressed={liked}
        className={s.like}
        onClick={onLike}
      >
        <Heart size={16} fill={liked ? "currentColor" : "none"} />
        <span key={String(liked)}>{liked ? 1 : 0}</span>
        {liked &&
          Array.from({ length: 8 }, (_, i) => <i key={i} style={{ rotate: i * 45 + "deg" }} />)}
      </button>
      <button
        type="button"
        aria-label="复制回复"
        title="复制回复"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setCopy("已复制");
          } catch {
            setCopy("复制失败，请手动复制");
          }
          if (timer.current) clearTimeout(timer.current);
          timer.current = setTimeout(() => setCopy(""), 2000);
        }}
      >
        {copy === "已复制" ? <Check size={16} /> : <Copy size={16} />}
        <span aria-live="polite">{copy}</span>
      </button>
      <button
        type="button"
        title={saved ? "取消收藏" : "收藏回复"}
        aria-label={saved ? "取消收藏" : "收藏回复"}
        aria-pressed={saved}
        onClick={(e) => {
          const target = anchor.current;
          if (!saved && target && motion()) {
            const start = e.currentTarget.getBoundingClientRect(),
              end = target.getBoundingClientRect();
            const icon = e.currentTarget.querySelector("svg")?.cloneNode(true) as
              SVGElement | undefined;
            if (icon) {
              const dx = end.left - start.left,
                dy = end.top - start.top;
              icon.setAttribute("class", s.flight ?? "");
              icon.style.left = start.left + "px";
              icon.style.top = start.top + "px";
              document.body.append(icon);
              const a = icon.animate(
                [
                  { transform: "translate(0,0)" },
                  {
                    transform:
                      "translate(" + dx * 0.35 + "px," + (dy * 0.75 - 45) + "px) scale(1.25)",
                  },
                  { transform: "translate(" + dx + "px," + dy + "px) scale(.5)" },
                ],
                { duration: 460, easing: "ease-in" },
              );
              a.onfinish = a.oncancel = () => icon.remove();
            }
          }
          onSave();
        }}
      >
        <Bookmark size={16} fill={saved ? "currentColor" : "none"} />
      </button>
      <ReadSlider read={read} mark={onRead} />
    </div>
  );
}
