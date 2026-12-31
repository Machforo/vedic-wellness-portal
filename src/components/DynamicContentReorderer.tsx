import React from "react";
import { useLocation } from "react-router-dom";
import { usePageLayout } from "@/hooks/usePageLayout";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import CustomSectionRenderer from "@/components/CustomSectionRenderer";
import PageHeader from "@/components/PageHeader";
import PageGallery from "@/components/PageGallery";
import EnquiryCTA from "@/components/EnquiryCTA";
import CTASection from "@/components/CTASection";
import DynamicPageSections from "@/components/DynamicPageSections";

/**
 * Applies the admin's "Section Movement & Layout" to pages written as plain
 * <Layout>…</Layout>. A page is split into blocks: the header, each block inside
 * the main container, and the enquiry banner. Block ids come from the position in
 * the source and must match ishan-admin/scripts/extract-page-sections.cjs.
 */
export function getPageIdFromPath(pathname: string): string {
  if (!pathname || pathname === "/" || pathname === "/home") return "homepage";
  const raw = pathname.replace(/^\/+/, "").replace(/\/+$/, "");
  if (raw === "about") return "about_us";
  return raw.replace(/-/g, "_");
}

type El = React.ReactElement<any>;
interface Block { id: string; node: React.ReactNode; section?: El; box?: El }

const list = (children: React.ReactNode): React.ReactNode[] => (Array.isArray(children) ? children : children === undefined ? [] : [children]);
const isTag = (node: React.ReactNode, ...tags: unknown[]): node is El => React.isValidElement(node) && tags.includes(node.type);

function toBlocks(children: React.ReactNode): Block[] {
  const blocks: Block[] = [];
  list(children).forEach((child, i) => {
    if (isTag(child, PageHeader)) return blocks.push({ id: "header", node: child });
    if (isTag(child, EnquiryCTA, CTASection)) return blocks.push({ id: "cta", node: child });
    if (isTag(child, PageGallery)) return blocks.push({ id: "gallery", node: child });
    const inner = isTag(child, "section", "div") ? list(child.props.children) : [];
    const box = inner.length === 1 && isTag(inner[0], "div") ? inner[0] : null;
    const parts = box ? list(box.props.children) : [];
    if (box && parts.length > 1 && !/\b(grid|flex)\b/.test(box.props.className ?? "grid")) {
      parts.forEach((node, j) => blocks.push({ id: `block_${i}_${j}`, node, section: child as unknown as El, box }));
    } else blocks.push({ id: `block_${i}`, node: child });
  });
  return blocks;
}

function RevealScope({ children }: { children: React.ReactNode }) {
  const ref = useScrollReveal<HTMLDivElement>();
  return <div ref={ref}>{children}</div>;
}

function Arranged({ children, pathname }: { children: React.ReactNode; pathname: string }) {
  const { data } = usePageLayout(getPageIdFromPath(pathname));
  const sections = data?.sections;
  const blocks = toBlocks(children);
  const natural = blocks.map((b) => b.id).filter((id) => id !== "gallery").join();
  const wanted = (Array.isArray(sections) ? sections : []).filter((s) => !s.isHidden);
  const hidden = new Set((sections || []).filter((s) => s.isHidden).map((s) => s.id));

  // Nothing was moved, hidden or added: show the page exactly as written.
  if (!sections?.length || (!hidden.size && wanted.filter((s) => s.id !== "gallery").map((s) => s.id).join() === natural && wanted[wanted.length - 1]?.id === "gallery")) {
    return <>{children}</>;
  }

  (window as any).__renderedDynamicPagePath = pathname;
  const used = new Set<string>();
  const order: (Block | { id: string; node: React.ReactNode; section?: undefined; box?: undefined })[] = [];
  wanted.forEach((s) => {
    if (used.has(s.id)) return;
    used.add(s.id);
    const own = blocks.find((b) => b.id === s.id);
    if (own) order.push(own);
    else if (s.id.includes("gallery") || s.type === "gallery") order.push({ id: s.id, node: <PageGallery isInline={true} /> });
    else if (s.type !== "builtin") order.push({ id: s.id, node: <CustomSectionRenderer section={s} /> });
  });
  blocks.forEach((b) => { if (!used.has(b.id) && !hidden.has(b.id)) order.push(b); });

  // Neighbouring blocks from the same section stay inside one copy of it.
  const out: React.ReactNode[] = [];
  for (let i = 0; i < order.length; i++) {
    const { section, box } = order[i];
    if (!section || !box) { out.push(<React.Fragment key={order[i].id}>{order[i].node}</React.Fragment>); continue; }
    const run: Block[] = [];
    while (i < order.length && order[i].section === section) run.push(order[i++]);
    i--;
    if (run.every((b) => !b.node)) continue;
    out.push(React.cloneElement(section, { key: run[0].id }, React.cloneElement(box, {}, run.map((b) => <React.Fragment key={b.id}>{b.node}</React.Fragment>))));
  }
  return <RevealScope key={order.map((b) => b.id).join()}>{out}</RevealScope>;
}

export default function DynamicContentReorderer({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  // The homepage, 404 and nested pages such as /p/… and /courses/…, and pages with their own section list, arrange themselves.
  const own = pathname === "/" || pathname === "/404" || pathname.slice(1).includes("/") || list(children).some((c) => isTag(c, DynamicPageSections));
  return own ? <>{children}</> : <Arranged key={pathname} pathname={pathname}>{children}</Arranged>;
}
