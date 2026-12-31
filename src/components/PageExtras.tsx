import { useLocation } from "react-router-dom";
import { useAyurvedaData as useSiteData } from "@/hooks/useAyurvedaData";
import { rt } from "@/lib/richText";
import { PAGE_EXTRAS, type PageExtra } from "@/lib/pageExtras";

const at = (source: any, path?: string) => (path ? path.split(".").reduce((value, key) => value?.[key], source) : source);
const list = (value: any): any[] => (Array.isArray(value) ? value : value ? [value] : []);
const words = (value: any) => list(value).map((v) => (typeof v === "string" ? v : v?.text)).filter(Boolean).join(", ");

function Extra({ extra, path }: { extra: PageExtra; path: string }) {
  const { data } = useSiteData(extra.endpoint);
  const source = extra.bySlug ? list(data).find((d) => d?.slug === path) : at(data, extra.section);

  const photos = list(source).flatMap((s) => (extra.images || []).flatMap((field) => list(at(s, field))))
    .map((p: any) => ({ url: p?.url || p?.image || p, caption: p?.caption }))
    .filter((p) => typeof p.url === "string" && p.url);
  const texts = (extra.texts || []).map((t) => ({ ...t, value: at(source, t.field) })).filter((t) => typeof t.value === "string" && t.value.trim());
  const cards = list(at(source, extra.cards?.field)).filter((c) => extra.cards && (c?.[extra.cards.title] || c?.[extra.cards.image || ""]));
  if (!photos.length && !texts.length && !cards.length) return null;

  return (
    <section className="py-12 bg-background">
      <div className="container-wide space-y-10">
        {texts.map((t) => (
          <div key={t.field} className="max-w-4xl mx-auto">
            {t.heading && <h2 className="text-2xl font-bold text-foreground mb-4">{t.heading}</h2>}
            {t.link
              ? <a href={t.value} className="font-semibold text-navy underline">{t.link}</a>
              : <div className="leading-relaxed text-foreground/80" dangerouslySetInnerHTML={{ __html: rt(t.value) }} />}
          </div>
        ))}
        {cards.length > 0 && extra.cards && (
          <div>
            {extra.cards.heading && <h2 className="text-2xl font-bold text-foreground mb-6">{extra.cards.heading}</h2>}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {cards.map((c, i) => (
                <div key={i} className="rounded-xl border bg-card p-6">
                  {extra.cards!.image && c[extra.cards!.image] && <img src={c[extra.cards!.image]} alt={c[extra.cards!.title] || ""} loading="lazy" className="w-full h-48 object-cover rounded-lg mb-4" />}
                  <h3 className="font-bold text-foreground mb-2">{c[extra.cards!.title]}</h3>
                  {extra.cards!.lines.map((line) => words(c[line]) && (
                    <div key={line} className="text-sm leading-relaxed text-foreground/70" dangerouslySetInnerHTML={{ __html: rt(words(c[line])) }} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
        {photos.length > 0 && (
          <div className={photos.length === 1 ? "max-w-4xl mx-auto" : "grid sm:grid-cols-2 lg:grid-cols-3 gap-6"}>
            {photos.map((p, i) => (
              <figure key={p.url + i}>
                <img src={p.url} alt={p.caption || ""} loading="lazy" className={`w-full object-cover rounded-2xl border ${photos.length === 1 ? "max-h-[480px]" : "h-56"}`} />
                {p.caption && <figcaption className="mt-2 text-sm text-muted-foreground">{p.caption}</figcaption>}
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/** Shows admin fields that the page's own design has no place for. Empty fields show nothing. */
export default function PageExtras() {
  const path = useLocation().pathname.replace(/(.)\/$/, "$1");
  return <>{(PAGE_EXTRAS[path] || []).map((extra, i) => <Extra key={path + i} extra={extra} path={path} />)}</>;
}
