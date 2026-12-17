import path from "path";
import { fileURLToPath } from "url";
import { gzipSync } from "zlib";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const UNSAFE_7BIT = [0, 10, 13, 34, 38, 60, 92]; // \0, \n, \r, ", &, <, \
const MIME_TYPES = ["image/jpeg", "audio/mpeg", "image/png", "image/webp", "video/mp4"] as const;

function encodeBase121(buf: Buffer): string {
  const maxBytes = Math.ceil((buf.length * 8) / 7) * 2 + 2;
  const out = Buffer.allocUnsafe(maxBytes);
  let pos = 0;
  let acc = 0;
  let bits = 0;
  const emit = (v: number) => {
    const idx = UNSAFE_7BIT.indexOf(v);
    if (idx >= 0) {
      out[pos++] = 0xc2;
      out[pos++] = 0xa1 + idx;
    } else {
      out[pos++] = v;
    }
  };
  for (let i = 0; i < buf.length; i++) {
    acc |= buf[i] << bits;
    bits += 8;
    while (bits >= 7) {
      emit(acc & 127);
      acc >>>= 7;
      bits -= 7;
    }
  }
  if (bits > 0) emit(acc & 127);
  return out.subarray(0, pos).toString("utf8");
}

function u32le(n: number): Buffer {
  const b = Buffer.allocUnsafe(4);
  b.writeUInt32LE(n, 0);
  return b;
}

function u16le(n: number): Buffer {
  const b = Buffer.allocUnsafe(2);
  b.writeUInt16LE(n, 0);
  return b;
}

/**
 * Losslessly compresses the single-file bundle by:
 * 1) Extracting base64-inlined images/audio back to raw bytes (eliminating +33% base64 bloat)
 * 2) Gzip-compressing CSS + JS at level 9
 * 3) Packing everything via Base121 UTF-8 encoding with a tiny browser DecompressionStream loader
 */
function compressSingleFile(): Plugin {
  return {
    name: "compress-singlefile",
    enforce: "post",
    apply: "build",
    generateBundle(_, bundle) {
      const htmlAsset = bundle["index.html"];
      if (!htmlAsset || htmlAsset.type !== "asset") return;
      const html = String(htmlAsset.source);

      const styleMatch = html.match(/<style[^>]*>([\s\S]*?)<\/style>/);
      const scriptMatch = html.match(/<script type="module"[^>]*>([\s\S]*?)<\/script>/);
      if (!styleMatch || !scriptMatch) return;

      const cssBuf = Buffer.from(styleMatch[1], "utf8");
      let jsCode = scriptMatch[1];

      const assetMap = new Map<string, number>();
      const assets: { mimeIdx: number; buf: Buffer }[] = [];

      jsCode = jsCode.replace(
        /(['"])data:(image\/(?:jpeg|png|webp)|audio\/mpeg|video\/mp4);base64,([A-Za-z0-9+/=]+)\1/g,
        (_, _q, mime: string, b64: string) => {
          const key = `${mime}:${b64}`;
          let idx = assetMap.get(key);
          if (idx === undefined) {
            const mimeIdx = MIME_TYPES.indexOf(mime as (typeof MIME_TYPES)[number]);
            idx = assets.length;
            assetMap.set(key, idx);
            assets.push({ mimeIdx, buf: Buffer.from(b64, "base64") });
          }
          return `self.__A[${idx}]`;
        }
      );

      const jsBuf = Buffer.from(jsCode, "utf8");
      const gzCode = gzipSync(Buffer.concat([u32le(cssBuf.length), cssBuf, jsBuf]), { level: 9 });

      const parts: Buffer[] = [u32le(gzCode.length), gzCode, u16le(assets.length)];
      for (const a of assets) {
        parts.push(Buffer.from([a.mimeIdx]), u32le(a.buf.length), a.buf);
      }
      const pack = Buffer.concat(parts);
      const encoded = encodeBase121(pack);

      const headHtml = html
        .replace(styleMatch[0], () => "")
        .replace(scriptMatch[0], () => "")
        .replace(/>\s+</g, "><")
        .replace(/\s+/g, " ")
        .trim();

      const loader =
        `<script id="p" type="text/plain" data-n="${pack.length}">${encoded}</script>` +
        `<script>(async()=>{const e=document.getElementById("p"),s=e.textContent,n=+e.dataset.n,o=new Uint8Array(n),T=[0,10,13,34,38,60,92];e.remove();let a=0,b=0,j=0;for(let i=0;i<s.length&&j<n;i++){const c=s.charCodeAt(i),v=c>127?T[c-161]:c;a|=v<<b;b+=7;while(b>=8&&j<n){o[j++]=a&255;a>>>=8;b-=8}}const dv=new DataView(o.buffer),gl=dv.getUint32(0,!0);let p=4+gl;const cnt=dv.getUint16(p,!0);p+=2;const M=["image/jpeg","audio/mpeg","image/png","image/webp","video/mp4"],A=[];for(let i=0;i<cnt;i++){const t=o[p++],l=dv.getUint32(p,!0);p+=4;A.push(URL.createObjectURL(new Blob([o.subarray(p,p+l)],{type:M[t]})));p+=l}self.__A=A;const gz=new Response(new Blob([o.subarray(4,4+gl)]).stream().pipeThrough(new DecompressionStream("gzip"))),raw=new Uint8Array(await gz.arrayBuffer()),cl=new DataView(raw.buffer).getUint32(0,!0),td=new TextDecoder();const st=document.createElement("style");st.textContent=td.decode(raw.subarray(4,4+cl));document.head.appendChild(st);const sc=document.createElement("script");sc.type="module";sc.textContent=td.decode(raw.subarray(4+cl));document.body.appendChild(sc)})();</script>`;

      htmlAsset.source = headHtml.replace("</body>", () => `${loader}</body>`);
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const isSingleFile = mode === "singlefile";
  return {
    base: "./",
    plugins: [
      react(),
      tailwindcss(),
      ...(isSingleFile ? [viteSingleFile({ removeViteModuleLoader: true }), compressSingleFile()] : []),
    ],
    build: {
      assetsInlineLimit: 4096,
    },
    esbuild: {
      legalComments: "none",
    },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "src"),
      },
    },
  };
});
