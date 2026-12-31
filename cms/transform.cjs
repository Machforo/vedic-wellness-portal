/**
 * Makes the wording, images and links written in this site's source editable
 * from the admin panel ("Page Text & Images").
 *
 * At build time every visible text / image / link in src/ is wrapped as
 *   cms("pages/About|1a2b3c4d", "the original wording")
 * so the source stays readable and an unedited site looks exactly the same.
 * src/lib/cms loads the edits. After changing wording in the source, run
 *   node scripts/extract-page-text.cjs      (in ishan-admin)
 * so the admin panel lists the new wording.
 *
 * This file is identical in every website; keep the copies in sync.
 */
const crypto = require("crypto");
const path = require("path");
const ts = require("typescript");

const SKIP = /(^|\/)(components\/ui|hooks|lib|test|tests|context)\/|(^|\/)(main|index|App|vite-env\.d|setupTests)\.[jt]sx?$|\.(test|spec|d)\.[jt]sx?$/;
const IMAGE = /\.(png|jpe?g|webp|svg|gif|avif)(\?[^\s]*)?$|^https?:\/\/(images\.unsplash\.com|res\.cloudinary\.com|images\.pexels\.com|ui-avatars\.com|picsum\.photos)\//i;
const FILE = /\.(pdf|docx?|xlsx?|mp4|webm|zip)(\?[^\s]*)?$/i;
const LINK = /^(https?:\/\/|\/(?!\/)|mailto:|tel:|#[\w-])/i;
const IMPORTED = /\.(png|jpe?g|webp|svg|gif|avif|mp4|webm|pdf)$/i;

const LINK_NAMES = /^(href|to|link|url|path|ctaLink|buttonLink|website|[a-zA-Z]*(Href|Url|Link))$/;
const TEXT_NAMES = /^(title|subtitle|label|name|heading|subheading|description|desc|text|content|placeholder|alt|aria-label|quote|question|answer|q|a|caption|badge|role|designation|message|tagline|eyebrow|summary|overview|cta|ctaText|buttonText|fullName|detail|details|note|dept|company|org|year|date|duration|fee|eligibility|venue|time|stat|number|value|suffix|prefix|unit|address|phone|email)$/;
const NEVER = /^(className|class|id|key|icon|iconName|type|variant|size|slug|color|bg|bgColor|gradient|accent|border|style|ref|rel|target|as|side|align|loading|decoding|fetchPriority|autoComplete|inputMode|pattern|accept|viewBox|d|fill|stroke|xmlns|points|transform|defaultValue|sectionKey|pageId|sectionId|portal|endpoint|queryKey|layout|specsGrid|source|htmlFor|tabIndex|animation|width|height|sandbox|allow|frameBorder|preload|kind|anchor|orientation|mode|position|class[A-Z]\w*|\w+Class|\w+ClassName|theme|align\w*|crossOrigin|referrerPolicy|charset|encType|format|scroll\w*|strokeLinecap|strokeLinejoin|strokeWidth|data-.*|aria-(?!label$).*)$/;
const INTRINSIC_TEXT = /^(placeholder|title|alt|aria-label)$/;
const TEXT_CALLS = /^(toast(\.\w+)?|alert|rt|sonner|Object\.freeze|\w*[sS]ections\.push|useMemo|React\.useMemo|memo|encodeURIComponent|[\s\S]*\.(min|max|length|regex|email|refine|nonempty)|set(Error|Message|Status|Notice|Feedback)\w*)$/;

const hasWord = (s) => /[\p{L}\p{N}]/u.test(s);
const looksLikeClasses = (s) => !/[A-Z]/.test(s.replace(/\[[^\]]*\]/g, "")) && /(^|\s)[!-]?[a-z0-9]+([-:][a-z0-9[\]/.%#()_:-]+)(\s|$)/.test(s) && !/[.,!?'’]($|\s)/.test(s);
const looksLikeText = (s) => {
  const t = s.trim();
  if (!/\p{L}/u.test(t)) return /\d/.test(t) && /[%+₹,/ -]/.test(t) && !/^[\d\s.,-]+$/.test(t);
  if (looksLikeClasses(t)) return false;
  if (/^(rgba?|hsla?|var|calc|url|linear-gradient|translate|scale|cubic-bezier)\(/.test(t) || /^#[0-9a-f]{3,8}$/i.test(t)) return false;
  if (/^[\w.-]+\/[\w.+-]+$/.test(t) && !/[A-Z]/.test(t)) return false; // mime type
  if (/^[\p{L}\p{N}_$-]+$/u.test(t)) return /^[A-Z]/.test(t) && !/^[A-Z0-9_]+_[A-Z0-9_]+$/.test(t); // single word
  return true;
};

const keyFor = (file, value) => `${file}|${crypto.createHash("sha1").update(value).digest("hex").slice(0, 8)}`;

// Same whitespace rules React applies to text between tags.
function jsxText(raw) {
  const lines = raw.split(/\r\n|\n|\r/);
  return lines
    .map((l, i) => {
      let s = l.replace(/\t/g, " ");
      if (i > 0) s = s.replace(/^ +/, "");
      if (i < lines.length - 1) s = s.replace(/ +$/, "");
      return s;
    })
    .filter(Boolean)
    .join(" ");
}

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0", copy: "©", reg: "®", trade: "™", hellip: "…", mdash: "—", ndash: "–", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", bull: "•", middot: "·", rarr: "→", larr: "←", times: "×", laquo: "«", raquo: "»", deg: "°" };
const decode = (s) =>
  s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => {
    if (e[0] === "#") return String.fromCodePoint(/^#x/i.test(e) ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    return ENTITIES[e] ?? m;
  });

/** @returns {{ code: string, entries: Array }} */
function transform(code, relPath) {
  const rel = relPath.replace(/\\/g, "/");
  if (!/\.[jt]sx?$/.test(rel) || SKIP.test(rel)) return { code, entries: [] };
  const file = rel.replace(/\.[jt]sx?$/, "").replace(/[^\w./-]/g, "_");
  const isJsx = /x$/.test(rel) || /\.js$/.test(rel);
  const sf = ts.createSourceFile(rel, code, ts.ScriptTarget.Latest, true, isJsx ? ts.ScriptKind.TSX : ts.ScriptKind.TS);

  // Words the code itself compares or looks up. Rewording those would break
  // filters and tabs, so they are only editable where they are plain page text.
  const reserved = new Set();
  const identityProps = new Set();
  // Lists used only when the admin has saved nothing: saved || builtIn, saved.length > 0 ? saved : builtIn
  const backups = new Set();
  const bare = (n) => { while (n && (ts.isParenthesizedExpression(n) || ts.isAsExpression(n))) n = n.expression; return n; };
  const isBackupBranch = (c) => /\.length|\bdata\b|\?\./.test(c.condition.getText(sf));
  const lit = (n) => n && (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n));
  const COMPARE = new Set([ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.EqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsToken]);
  (function scan(n) {
    const spare = ts.isBinaryExpression(n) && (n.operatorToken.kind === ts.SyntaxKind.BarBarToken || n.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken) ? bare(n.right) : ts.isConditionalExpression(n) && isBackupBranch(n) ? bare(n.whenFalse) : null;
    if (spare && ts.isIdentifier(spare)) backups.add(spare.text);
    if (ts.isBinaryExpression(n) && COMPARE.has(n.operatorToken.kind)) {
      for (const [side, other] of [[n.left, n.right], [n.right, n.left]]) {
        if (lit(side)) reserved.add(side.text);
        // Saved content is filtered by these, so built-in and saved wording must match.
        if (ts.isPropertyAccessExpression(side) && !lit(other) && /^(category|dept|department|type|tag|group|status|level|section)$/.test(side.name.text)) identityProps.add(side.name.text);
      }
    } else if (ts.isCaseClause(n) && lit(n.expression)) reserved.add(n.expression.text);
    else if (ts.isElementAccessExpression(n)) {
      if (lit(n.argumentExpression)) reserved.add(n.argumentExpression.text);
      else if (ts.isPropertyAccessExpression(n.argumentExpression)) identityProps.add(n.argumentExpression.name.text);
    } else if (ts.isPropertyAssignment(n) && ts.isStringLiteral(n.name)) reserved.add(n.name.text);
    else if (ts.isCallExpression(n)) {
      const callee = n.expression.getText(sf);
      if (/(^|\.)(useState|includes|indexOf|startsWith|has|get)(<.*>)?$/.test(callee)) {
        n.arguments.forEach((a) => lit(a) && reserved.add(a.text));
      }
    } else if (ts.isArrayLiteralExpression(n) && n.elements.some((e) => lit(e) && /^All\b/.test(e.text))) {
      n.elements.forEach((e) => lit(e) && reserved.add(e.text));
    }
    ts.forEachChild(n, scan);
  })(sf);
  ["length", "href", "path", "url", "to", "status", "key", "id"].forEach((p) => identityProps.delete(p));

  const edits = [];
  const entries = [];
  const newlines = (node) => "\n".repeat((code.slice(node.getStart(sf), node.end).match(/\n/g) || []).length);
  const call = (value, type, node, fallback) => {
    const key = keyFor(file, value);
    entries.push({ key, type, value, pos: node.getStart(sf), ...(fallback ? { fallback: true } : {}) });
    return `__cms(${JSON.stringify(key)}, ${JSON.stringify(value)}${type === "text" ? "" : ", 1"})`;
  };
  const wrapParts = (value) => {
    const [, lead, core, trail] = value.match(/^(\s*)([\s\S]*?)(\s*)$/);
    return { lead, core, trail };
  };
  const textCall = (value, node, fallback) => {
    const { lead, core, trail } = wrapParts(value);
    const c = call(core, "text", node, fallback);
    if (!lead && !trail) return c;
    return `(${lead ? JSON.stringify(lead) + " + " : ""}${c}${trail ? " + " + JSON.stringify(trail) : ""})`;
  };

  /** Where is this literal used? Returns { kind, name } or null to leave it alone. */
  function context(node) {
    if (ts.isPropertyAssignment(node.parent) && node.parent.name.text === "method" && !/\s/.test(node.text ?? "")) return null;
    let n = node;
    let p = node.parent;
    let fallback = false;
    let name = null;
    let display = false;
    let decided = false;
    let sawArray = false;
    while (p) {
      if (ts.isArrayLiteralExpression(p)) sawArray = true;
      if (ts.isTypeNode(p) || ts.isImportDeclaration(p) || ts.isExportDeclaration(p) || ts.isExternalModuleReference(p) || ts.isEnumMember(p)) return null;
      if (ts.isAsExpression(p) && p.type.getText(sf) === "const" && p.expression === node) return null;
      if (ts.isBinaryExpression(p)) {
        const op = p.operatorToken.kind;
        if (op === ts.SyntaxKind.BarBarToken || op === ts.SyntaxKind.QuestionQuestionToken) {
          if (p.right === n) fallback = true;
        } else if (op === ts.SyntaxKind.AmpersandAmpersandToken) {
          if (p.left === n) return null;
        } else if (op === ts.SyntaxKind.EqualsToken) {
          if (!decided) { name = ts.isPropertyAccessExpression(p.left) ? p.left.name.text : ""; decided = true; }
        } else if (op !== ts.SyntaxKind.PlusToken) return null;
      } else if (ts.isConditionalExpression(p)) {
        if (p.condition === n) return null;
        if (p.whenFalse === n && sawArray && isBackupBranch(p)) fallback = true;
      } else if (ts.isElementAccessExpression(p)) {
        if (p.argumentExpression === n) return null;
      } else if (ts.isCaseClause(p)) {
        if (p.expression === n) return null;
      } else if (ts.isPropertyAssignment(p)) {
        if (p.name === n) return null;
        if (!decided) { name = p.name.text ?? ""; decided = true; }
        else if (NEVER.test(p.name.text || "") && p.name.text !== "value") return null;
      } else if (ts.isPropertyAccessExpression(p)) {
        // [{ … }].map(…) is page content; "…".split() and similar are not.
        if (sawArray && /^(map|filter|slice|concat|flatMap)$/.test(p.name.text)) {
          if (!decided) { name = ""; decided = true; }
          break;
        }
        return null;
      } else if (ts.isNewExpression(p) || ts.isTaggedTemplateExpression(p) || ts.isThrowStatement(p)) {
        return null;
      } else if (ts.isTemplateSpan(p) || ts.isTemplateExpression(p)) {
        // literal inside `${…}`: judged by where the template itself sits
      } else if (ts.isCallExpression(p)) {
        if (p.expression !== n) {
          const callee = p.expression.getText(sf);
          const state = decided && /(^|\.)useState$/.test(callee); // useState({ heading: "…" })
          if (!TEXT_CALLS.test(callee) && !state) return null;
          if (state) fallback = true; // replaced by the saved content
          if (!decided) { name = ""; decided = true; display = /^(toast|alert|rt)/.test(callee) || /\./.test(callee); }
        }
      } else if (ts.isJsxAttribute(p)) {
        const attr = p.name.getText(sf);
        const tag = p.parent.parent.tagName.getText(sf);
        const intrinsic = /^[a-z]/.test(tag);
        if (NEVER.test(attr) || /^(Route|Navigate|DynamicPageRenderer)$/.test(tag)) return null;
        if (intrinsic && !INTRINSIC_TEXT.test(attr) && !/^(src|poster|href|srcSet)$/.test(attr) && !decided) return null;
        if (intrinsic && attr === "value" && !decided) return null;
        if (!decided) { name = attr; decided = true; }
        break;
      } else if (ts.isJsxExpression(p)) {
        if (ts.isJsxElement(p.parent) || ts.isJsxFragment(p.parent)) {
          if (!decided) { display = true; decided = true; }
          break;
        }
      } else if (ts.isVariableDeclaration(p)) {
        const v = p.name.getText(sf);
        if (/^(default|fallback)/i.test(v) || backups.has(v)) fallback = true;
        if (/(class|color|gradient|variant|style|apiBase|endpoint|key)$/i.test(v)) return null;
        if (!decided) { name = ""; decided = true; }
      } else if (ts.isParameter(p) || ts.isBindingElement(p)) {
        const b = p.name.getText(sf);
        if (!decided) { name = b; decided = true; fallback = true; }
      } else if (ts.isPropertyDeclaration(p)) {
        return null;
      } else if (ts.isFunctionLike(p)) {
        if (!decided) { name = ""; decided = true; }
        // Code inside a callback: whatever wraps the callback no longer matters.
        break;
      }
      n = p;
      p = p.parent;
    }
    return { name: name || "", display, fallback };
  }

  function classify(value, ctx) {
    const v = value.trim();
    if (!v || /<\/?(script|style)\b|@keyframes/i.test(v)) return null;
    if (ctx.name && NEVER.test(ctx.name)) return null;
    if (/\/api(\/|$)|^\/\/|localhost|w3\.org/.test(v) && LINK.test(v)) return null;
    if (/^(data|blob):/.test(v)) return null;
    if (!/\s/.test(v) || IMAGE.test(v)) {
      if (IMAGE.test(v) && /^(https?:\/\/|\/)/.test(v)) return "image";
      if (FILE.test(v) && /^(https?:\/\/|\/)/.test(v)) return "link";
      if (LINK.test(v)) return ctx.display ? "text" : LINK_NAMES.test(ctx.name) || /^(https?:|mailto:|tel:)/i.test(v) ? "link" : null;
    }
    if (LINK_NAMES.test(ctx.name) || /^(src|poster|srcSet|image|img|photo|logo)$/.test(ctx.name)) return null;
    if (ctx.display) return hasWord(v) ? "text" : null;
    if (reserved.has(value) || identityProps.has(ctx.name)) return null;
    if (TEXT_NAMES.test(ctx.name)) return /\p{L}/u.test(v) || looksLikeText(v) || /^\d[\d,.+]*$/.test(v) ? (looksLikeClasses(v) ? null : "text") : null;
    return looksLikeText(v) ? "text" : null;
  }

  function visit(n) {
    // Page code, never wording.
    if (ts.isJsxElement(n) && /^(style|script)$/.test(n.openingElement.tagName.getText(sf))) return;
    if (ts.isImportDeclaration(n)) {
      const src = n.moduleSpecifier.text;
      const c = n.importClause;
      if (IMPORTED.test(src) && c?.name && !c.namedBindings) {
        const local = c.name.text;
        const asset = path.posix.basename(src);
        const key = keyFor(file, asset);
        entries.push({ key, type: /\.(mp4|webm|pdf)$/i.test(src) ? "link" : "image", value: "", asset, pos: n.getStart(sf) });
        edits.push([n.getStart(sf), n.end, `import __asset_${local} from ${JSON.stringify(src)}; const ${local} = __cms(${JSON.stringify(key)}, __asset_${local}, 1);`]);
      }
      return;
    }
    if (ts.isJsxText(n)) {
      const value = decode(jsxText(code.slice(n.pos, n.end)));
      if (value.trim() && hasWord(value)) {
        const { lead, core, trail } = wrapParts(value.replace(/\u00a0/g, "\u00a0"));
        const c = call(core, "text", n);
        const nl = "\n".repeat((code.slice(n.pos, n.end).match(/\n/g) || []).length);
        edits.push([n.pos, n.end, `{${nl}${lead ? JSON.stringify(lead) + " + " : ""}${c}${trail ? " + " + JSON.stringify(trail) : ""}}`]);
      }
      return;
    }
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
      const inAttr = ts.isJsxAttribute(n.parent);
      const value = inAttr ? decode(n.text) : n.text;
      const ctx = context(n);
      const type = ctx && classify(value, ctx);
      if (type) {
        const out = type === "text" ? textCall(value, n, ctx.fallback) : call(value, type, n, ctx.fallback);
        edits.push([n.getStart(sf), n.end, (inAttr ? `{${out}}` : out) + newlines(n)]);
      }
      return;
    }
    if (ts.isTemplateExpression(n)) {
      const ctx = context(n);
      const nm = ctx?.name || "";
      if (ctx && (ctx.display || (TEXT_NAMES.test(nm) && !identityProps.has(nm))) && !NEVER.test(nm) && !/^(https?:|\/|mailto:|tel:|#|\.)/.test(n.head.text)) {
        for (const part of [n.head, ...n.templateSpans.map((s) => s.literal)]) {
          if (!/\p{L}{2,}/u.test(part.text) || looksLikeClasses(part.text) || /^\s*[a-z]+-$/.test(part.text) || /<\/?(script|style)\b/i.test(part.text)) continue;
          const open = part === n.head ? "`" : "}";
          const close = part.kind === ts.SyntaxKind.TemplateTail ? "`" : "${";
          edits.push([part.getStart(sf), part.end, `${open}\${${textCall(part.text, part, ctx.fallback)}}${close}`]);
        }
      }
      n.templateSpans.forEach((s) => visit(s.expression));
      return;
    }
    if (ts.isTypeNode(n) || ts.isInterfaceDeclaration(n) || ts.isTypeAliasDeclaration(n)) return;
    ts.forEachChild(n, visit);
  }
  visit(sf);
  if (!edits.length) return { code, entries: [] };

  edits.sort((a, b) => b[0] - a[0]);
  let out = code;
  for (const [s, e, t] of edits) out = out.slice(0, s) + t + out.slice(e);
  const bom = out.startsWith("\ufeff") ? "\ufeff" : "";
  return { code: `${bom}import { cms as __cms } from "@/lib/cms"; ${out.slice(bom.length)}`, entries };
}

/** Vite plugin. */
function cmsContent() {
  const src = path.join(__dirname, "..", "src").replace(/\\/g, "/") + "/";
  return {
    name: "cms-content",
    enforce: "pre",
    transform(code, id) {
      const file = id.split("?")[0].replace(/\\/g, "/");
      if (id.includes("?") || !file.startsWith(src)) return null;
      const r = transform(code, file.slice(src.length));
      return r.entries.length ? { code: r.code, map: null } : null;
    },
    // Fixed-name copies of the built-in images, so the admin can preview them.
    generateBundle(_, bundle) {
      for (const f of Object.values(bundle)) {
        if (f.type !== "asset") continue;
        const from = f.originalFileNames?.[0] || f.originalFileName;
        if (from && IMPORTED.test(from)) this.emitFile({ type: "asset", fileName: `cms-preview/${path.posix.basename(from.replace(/\\/g, "/"))}`, source: f.source });
      }
    },
  };
}

module.exports = { transform, cmsContent, keyFor };
