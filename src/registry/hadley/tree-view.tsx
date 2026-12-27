"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useId, useState } from "react";

const ROW = 30;
const INDENT = 16;

export type TreeNode = { id: string; name: string; children?: TreeNode[] };

export type TreeViewProps = {
  data: TreeNode[];
  /** The ids of the folders that start open. */
  defaultExpanded?: string[];
  /** The id of the selected file, if you want to control it. */
  selected?: string;
  defaultSelected?: string;
  /** Called when a file is picked. Folders open and close instead. */
  onSelect?: (node: TreeNode) => void;
  /** How long a folder takes to open, in ms. 0 snaps. */
  speed?: number;
  "aria-label"?: string;
  className?: string;
};

type Row = { node: TreeNode; parent?: string };

/** The rows on show, top to bottom. */
function visibleRows(nodes: TreeNode[], open: Set<string>, parent?: string): Row[] {
  return nodes.flatMap((node) => [{ node, parent }, ...(node.children && open.has(node.id) ? visibleRows(node.children, open, node.id) : [])]);
}

/** The ids from the top level down to a node, itself included. */
function pathTo(nodes: TreeNode[], id?: string): string[] {
  for (const node of nodes) {
    if (node.id === id) return [node.id];
    const rest = pathTo(node.children ?? [], id);
    if (rest.length) return [node.id, ...rest];
  }
  return [];
}

/** A file tree that traces the path to what you've selected down its guide lines. */
export function TreeView({ data, defaultExpanded = [], selected: controlled, defaultSelected, onSelect, speed = 240, "aria-label": label = "Files", className = "" }: TreeViewProps) {
  const id = useId();
  const [open, setOpen] = useState(() => new Set(defaultExpanded));
  const [inner, setInner] = useState(defaultSelected);
  const selected = controlled ?? inner;
  const [focused, setFocused] = useState(selected);
  // Folders opened from the keyboard snap.
  const [keyed, setKeyed] = useState(false);
  const reduced = useReducedMotion();
  const duration = keyed || reduced ? 0 : speed / 1000;

  const rows = visibleRows(data, open);
  const path = pathTo(data, selected);
  // The tree is one tab stop: the row you were last on, or the first.
  const tabStop = rows.some((row) => row.node.id === focused) ? focused : rows[0]?.node.id;

  function toggle(node: TreeNode) {
    const next = new Set(open);
    if (!next.delete(node.id)) next.add(node.id);
    setOpen(next);
  }

  function choose(node: TreeNode, viaKeys: boolean) {
    setKeyed(viaKeys);
    if (node.children) return toggle(node);
    setInner(node.id);
    onSelect?.(node);
  }

  const focusRow = (row?: Row) => row && document.getElementById(`${id}-${row.node.id}`)?.focus();

  function onKeyDown(e: React.KeyboardEvent) {
    const at = rows.findIndex((row) => row.node.id === tabStop);
    if (at < 0 || e.ctrlKey || e.metaKey || e.altKey) return;
    const { node, parent } = rows[at];
    const isOpen = open.has(node.id);

    if (e.key === "ArrowDown") focusRow(rows[at + 1]);
    else if (e.key === "ArrowUp") focusRow(rows[at - 1]);
    else if (e.key === "Home") focusRow(rows[0]);
    else if (e.key === "End") focusRow(rows.at(-1));
    else if (e.key === "Enter" || e.key === " ") choose(node, true);
    else if (e.key === "ArrowRight") {
      if (node.children && !isOpen) choose(node, true);
      else if (node.children?.length) focusRow(rows[at + 1]);
    } else if (e.key === "ArrowLeft") {
      if (node.children && isOpen) choose(node, true);
      else focusRow(rows.find((row) => row.node.id === parent));
    } else {
      // Any letter jumps to the next row that starts with it.
      const match = [...rows.slice(at + 1), ...rows.slice(0, at)].find((row) => row.node.name.toLowerCase().startsWith(e.key.toLowerCase()));
      if (!match) return;
      focusRow(match);
    }
    e.preventDefault();
  }

  function branch(nodes: TreeNode[], depth: number) {
    const onPath = nodes.findIndex((node) => path.includes(node.id));
    // The guide runs under the caret of the folder these rows are in.
    const guide = depth * INDENT + 3;

    return nodes.map((node, i) => {
      const folder = !!node.children;
      const isOpen = open.has(node.id);
      return (
        <li
          key={node.id}
          id={`${id}-${node.id}`}
          role="treeitem"
          aria-label={node.name}
          aria-level={depth + 1}
          aria-expanded={folder ? isOpen : undefined}
          aria-selected={folder ? undefined : node.id === selected}
          tabIndex={node.id === tabStop ? 0 : -1}
          onFocus={(e) => e.target === e.currentTarget && setFocused(node.id)}
          className="relative outline-none [&:focus-visible>div]:outline-2"
        >
          <div
            onClick={() => choose(node, false)}
            // The fill is a hair shorter than the row, so two neighbors never touch.
            className={`relative flex cursor-default items-center gap-1.5 rounded-[14px] pr-3 -outline-offset-2 outline-current/40 before:absolute before:inset-x-0 before:inset-y-px before:rounded-[13px] before:transition-colors before:duration-150 ${node.id === selected ? "font-medium before:bg-current/9" : "before:bg-current/0 hover:before:bg-current/5"}`}
            style={{ height: ROW, paddingLeft: 12 + depth * INDENT }}
          >
            <Icon className={`size-3.5 transition-transform ${isOpen ? "rotate-90" : ""} ${folder ? "" : "invisible"}`} style={{ transitionDuration: `${duration}s` }}>
              <path d="m6 4 4 4-4 4" />
            </Icon>
            <Icon className="size-4">
              {folder ? <path d="M2 4.5a1 1 0 0 1 1-1h3L7.5 5H13a1 1 0 0 1 1 1v5.5a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1Z" /> : <path d="M4 2h5.5L12 4.5V14H4ZM9.5 2v2.5H12" />}
            </Icon>
            <span className="truncate">{node.name}</span>
          </div>

          {depth > 0 && (
            <span aria-hidden className="pointer-events-none">
              <span className="absolute top-0 w-px bg-current/15" style={{ left: guide, height: i === nodes.length - 1 ? ROW / 2 : "100%" }} />
              {i < onPath && <span className="absolute top-0 h-full w-px bg-current/60" style={{ left: guide }} />}
              {i === onPath && <span className="absolute top-0 rounded-bl-[5px] border-b border-l border-current/60" style={{ left: guide, height: ROW / 2, width: folder ? 8 : 24 }} />}
            </span>
          )}

          <AnimatePresence initial={false}>
            {folder && isOpen && (
              <motion.ul
                role="group"
                className="overflow-hidden"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration, ease: [0.23, 1, 0.32, 1] }}
              >
                {branch(node.children!, depth + 1)}
              </motion.ul>
            )}
          </AnimatePresence>
        </li>
      );
    });
  }

  return (
    <ul role="tree" aria-label={label} onKeyDown={onKeyDown} className={`w-full text-[13px] text-[#13181b] select-none dark:text-white ${className}`}>
      {branch(data, 0)}
    </ul>
  );
}

function Icon({ className, ...props }: React.ComponentProps<"svg">) {
  return <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`shrink-0 opacity-50 ${className}`} {...props} />;
}
