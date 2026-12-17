/**
 * Astro integration that lets blog posts use audio and video files stored next to their images
 * (`blog/<category>/assets/<slug>/`). Astro only processes Markdown image syntax, so relative `src`
 * attributes in raw <audio>, <video>, <source> and <track> tags are rewritten to `/blog/<path under blog/>`.
 * The files are copied there on build, and served from the source folder in dev.
 */
import { existsSync } from 'node:fs';
import { copyFile, mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import type { Root } from 'hast';
import { visit } from 'unist-util-visit';

const URL_BASE = '/blog/';
const MEDIA_EXTENSIONS = new Set(['.mp3', '.wav', '.ogg', '.m4a', '.flac', '.mp4', '.webm', '.mov', '.vtt']);
const MEDIA_TAGS = new Set(['audio', 'video', 'source', 'track']);
const RELATIVE_SRC = /^\.\.?\//;
// Raw HTML is still a string when rehype plugins run: Astro parses it after them, with rehype-raw.
const RAW_MEDIA_SRC = /(<(?:audio|video|source|track)\b[^>]*?\bsrc=)(["'])(\.\.?\/[^"']+)\2/gi;

type MediaNode = { type: string; value?: string; tagName?: string; properties?: Record<string, unknown> };

function isMedia(file: string): boolean {
  return MEDIA_EXTENSIONS.has(path.extname(file).toLowerCase());
}

function toMediaUrl(src: string, markdownFile: string, blogDir: string): string {
  const file = path.resolve(path.dirname(markdownFile), decodeURI(src));
  const relativePath = path.relative(blogDir, file);
  if (relativePath.startsWith('..') || path.isAbsolute(relativePath) || !isMedia(file)) return src;
  if (!existsSync(file)) {
    throw new Error(`Media file "${src}" not found (referenced in ${markdownFile})`);
  }
  return URL_BASE + relativePath.split(path.sep).map(encodeURIComponent).join('/');
}

function rehypeBlogMedia({ blogDir }: { blogDir: string }) {
  return (tree: Root, file: { path?: string }) => {
    const markdownFile = file.path;
    if (!markdownFile) return;

    visit(tree as unknown as MediaNode, (node: MediaNode) => {
      if (node.type === 'raw' && node.value) {
        node.value = node.value.replace(
          RAW_MEDIA_SRC,
          (_, start, quote, src) => `${start}${quote}${toMediaUrl(src, markdownFile, blogDir)}${quote}`,
        );
      } else if (node.type === 'element' && MEDIA_TAGS.has(node.tagName ?? '')) {
        const src = node.properties?.src;
        if (typeof src === 'string' && RELATIVE_SRC.test(src)) {
          node.properties!.src = toMediaUrl(src, markdownFile, blogDir);
        }
      }
    });
  };
}

export default function blogMedia(): AstroIntegration {
  let blogDir = '';

  return {
    name: 'blog-media',
    hooks: {
      'astro:config:setup': ({ config, updateConfig }) => {
        blogDir = fileURLToPath(new URL('blog/', config.root));
        updateConfig({ markdown: { rehypePlugins: [[rehypeBlogMedia, { blogDir }]] } });
      },
      'astro:server:setup': ({ server }) => {
        // Hand the file over to Vite's /@fs/ static serving, which handles range requests for seeking.
        server.middlewares.use((req, res, next) => {
          const url = req.url?.split('?')[0] ?? '';
          if (!url.startsWith(URL_BASE) || !isMedia(url)) return next();
          const file = path.join(blogDir, decodeURIComponent(url.slice(URL_BASE.length)));
          if (!file.startsWith(blogDir) || !existsSync(file)) return next();
          res.statusCode = 302;
          res.setHeader('Location', `/@fs/${file.split(path.sep).join('/').replace(/^\//, '')}`);
          res.end();
        });
      },
      'astro:build:done': async ({ dir }) => {
        const outDir = fileURLToPath(new URL('blog/', dir));
        const files = (await readdir(blogDir, { recursive: true })).filter(isMedia);
        for (const relativePath of files) {
          const target = path.join(outDir, relativePath);
          await mkdir(path.dirname(target), { recursive: true });
          await copyFile(path.join(blogDir, relativePath), target);
        }
      },
    },
  };
}
