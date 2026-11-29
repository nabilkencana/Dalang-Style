'use client';

/**
 * 3D page-turning magazine for a wayang story (one per slug, configured in lib/story-magazine.ts).
 * Every page is a 2D canvas (text printed large enough to read) mapped onto a
 * bendable three.js sheet. Visual pages are redrawn live: slow Ken Burns zoom,
 * drifting light motes and a blencong light that follows the pointer. When a
 * video exists at a visual's `video` it replaces the still image automatically.
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import * as THREE from 'three';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { getStoryBySlug, type WayangStoryItem } from '@/lib/wayang-stories';
import { getMagazine, type MagazineConfig, type MagazineMood } from '@/lib/story-magazine';

// ── Book geometry ───────────────────────────────────────────────────────────
const ASPECT = 1046 / 1480; // page width / height
const PW = 1;
const PH = PW / ASPECT;
const TEX_W = 1046;
const TEX_H = 1480;
const MARGIN = 112; // canvas px; text never sits closer to the page edge
const MARGIN_FRAC = MARGIN / TEX_W;
const SEGMENTS = 40;
const ROWS = 16; // vertical subdivisions so the page can curl diagonally
const FLIP_MS = 1150;
const BEND = 0.62; // how far the free edge lags behind the spine
const TWIST = 0.42; // top corner lags more than the bottom → diagonal curl
const STAGGER_MS = 140; // rapid clicks fan the sheets out instead of moving as one block

/** Everything that depends on which story the book holds. */
type Layout = {
  story: WayangStoryItem;
  cfg: MagazineConfig;
  // Sides: cover, purwaka, cast, (visual + text) per adegan, pitutur, makna, sumber, catatan, back cover
  sheets: number;
  spreads: number; // 0 = closed (cover), sheets = closed (back cover)
  labels: string[];
  motes: Mote[][];
  sumberSide: number;
  popupSheets: Set<number>;
  series: string;
};

function buildLayout(story: WayangStoryItem, cfg: MagazineConfig): Layout {
  const acts = story.acts.length;
  const sheets = acts + 4;
  return {
    story,
    cfg,
    sheets,
    spreads: sheets + 1,
    labels: [
      'Sampul',
      'Purwaka & Para Pelaku',
      ...story.acts.map((a) => a.actTitle.split(' — ')[0].replace(':', ' ·')),
      'Pitutur Luhur & Makna',
      'Sumber & Catatan Versi',
      'Sampul Belakang',
    ],
    motes: cfg.visuals.map((v, i) => makeMotes(v.mood === 'cosmic' ? 70 : 44, 7 + i * 11)),
    sumberSide: 3 + 2 * acts + 2,
    popupSheets: new Set((cfg.popups ?? []).map((p) => Math.floor((3 + 2 * p.act) / 2))),
    series: `SERI KISAH ${story.categoryLabel.toUpperCase()}`,
  };
}

const INK = '#2a1a0e';
const SEPIA = '#7a4f28';
const RUST = '#9a3b1b';
const GOLD = '#dedf42';

// ── Small canvas helpers ────────────────────────────────────────────────────
type Fonts = { serif: string; display: string; sans: string };

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number, firstIndent = 0): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    const limit = lines.length === 0 ? maxW - firstIndent : maxW;
    if (ctx.measureText(test).width > limit && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number, align: 'left' | 'center' = 'left') {
  const chars = [...text];
  const total = chars.reduce((s, c) => s + ctx.measureText(c).width + spacing, -spacing);
  let cx = align === 'center' ? x - total / 2 : x;
  const prev = ctx.textAlign;
  ctx.textAlign = 'left';
  for (const c of chars) {
    ctx.fillText(c, cx, y);
    cx += ctx.measureText(c).width + spacing;
  }
  ctx.textAlign = prev;
}

function coverDraw(ctx: CanvasRenderingContext2D, src: CanvasImageSource, sw: number, sh: number, x: number, y: number, w: number, h: number, zoom = 1, focusX = 0.5, focusY = 0.5) {
  const scale = Math.max(w / sw, h / sh) * zoom;
  const dw = sw * scale;
  const dh = sh * scale;
  ctx.drawImage(src, x + (w - dw) * focusX, y + (h - dh) * focusY, dw, dh);
}

let noiseCanvas: HTMLCanvasElement | null = null;
function noise(): HTMLCanvasElement {
  if (noiseCanvas) return noiseCanvas;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const img = g.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (Math.random() - 0.5) * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return (noiseCanvas = c);
}

function paper(ctx: CanvasRenderingContext2D, pageNo?: number, fonts?: Fonts) {
  ctx.fillStyle = '#efe2c3';
  ctx.fillRect(0, 0, TEX_W, TEX_H);
  const vg = ctx.createRadialGradient(TEX_W / 2, TEX_H / 2, TEX_H * 0.2, TEX_W / 2, TEX_H / 2, TEX_H * 0.75);
  vg.addColorStop(0, 'rgba(255,248,230,0.35)');
  vg.addColorStop(1, 'rgba(150,105,55,0.35)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, TEX_W, TEX_H);
  ctx.save();
  ctx.globalAlpha = 0.05;
  ctx.fillStyle = ctx.createPattern(noise(), 'repeat')!;
  ctx.fillRect(0, 0, TEX_W, TEX_H);
  ctx.restore();
  // Double rule frame
  ctx.strokeStyle = 'rgba(122,79,40,0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(52, 52, TEX_W - 104, TEX_H - 104);
  ctx.lineWidth = 1.2;
  ctx.strokeRect(66, 66, TEX_W - 132, TEX_H - 132);
  for (const [x, y] of [[59, 59], [TEX_W - 59, 59], [59, TEX_H - 59], [TEX_W - 59, TEX_H - 59]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = RUST;
    ctx.fillRect(-9, -9, 18, 18);
    ctx.restore();
  }
  if (pageNo !== undefined && fonts) {
    ctx.fillStyle = SEPIA;
    ctx.font = `italic 30px ${fonts.display}`;
    ctx.textAlign = 'center';
    ctx.fillText(`— ${pageNo} —`, TEX_W / 2, TEX_H - 84);
  }
}

function divider(ctx: CanvasRenderingContext2D, y: number, w = 360) {
  const cx = TEX_W / 2;
  ctx.strokeStyle = 'rgba(122,79,40,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, y);
  ctx.lineTo(cx - 22, y);
  ctx.moveTo(cx + 22, y);
  ctx.lineTo(cx + w / 2, y);
  ctx.stroke();
  ctx.save();
  ctx.translate(cx, y);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = RUST;
  ctx.fillRect(-8, -8, 16, 16);
  ctx.restore();
}

/** Body text that shrinks (down to minSize) until it fits the box. Returns the y after the last line. */
function bodyText(
  ctx: CanvasRenderingContext2D,
  paragraphs: string[],
  fonts: Fonts,
  x: number,
  y: number,
  maxW: number,
  maxY: number,
  opts: { size?: number; minSize?: number; dropCap?: boolean; color?: string; italic?: boolean } = {},
) {
  const { size = 38, minSize = 32, dropCap = false, color = INK, italic = false } = opts;
  for (let s = size; s >= minSize; s -= 1) {
    const lh = s * 1.55;
    const gap = s * 0.7;
    ctx.font = `${italic ? 'italic ' : ''}${s}px ${fonts.display}`;
    const capSize = s * 3.1;
    const capW = dropCap ? (() => {
      ctx.font = `700 ${capSize}px ${fonts.display}`;
      const w = ctx.measureText(paragraphs[0][0]).width + 14;
      ctx.font = `${italic ? 'italic ' : ''}${s}px ${fonts.display}`;
      return w;
    })() : 0;

    const blocks = paragraphs.map((p, pi) => {
      if (pi === 0 && dropCap) {
        const rest = p.slice(1);
        // first two lines are indented around the drop cap
        const words = rest.split(/\s+/);
        const lines: string[] = [];
        let line = '';
        for (const w of words) {
          const limit = lines.length < 2 ? maxW - capW : maxW;
          const test = line ? `${line} ${w}` : w;
          if (ctx.measureText(test).width > limit && line) {
            lines.push(line);
            line = w;
          } else line = test;
        }
        if (line) lines.push(line);
        return lines;
      }
      return wrap(ctx, p, maxW);
    });
    const total = blocks.reduce((h, b) => h + b.length * lh, 0) + gap * (blocks.length - 1);
    if (y + total > maxY && s > minSize) continue;

    ctx.fillStyle = color;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    let cy = y + s;
    blocks.forEach((lines, bi) => {
      lines.forEach((ln, li) => {
        const indent = bi === 0 && dropCap && li < 2 ? capW : 0;
        ctx.fillText(ln, x + indent, cy);
        cy += lh;
      });
      cy += gap;
    });
    if (dropCap) {
      ctx.save();
      ctx.font = `700 ${capSize}px ${fonts.display}`;
      ctx.fillStyle = RUST;
      ctx.fillText(paragraphs[0][0], x - 4, y + s + lh * 1 + 6);
      ctx.restore();
    }
    return cy - gap - s;
  }
  return y;
}

// ── Page painters ───────────────────────────────────────────────────────────
type Assets = {
  cover: HTMLImageElement;
  visuals: HTMLImageElement[];
  cast: HTMLImageElement[];
  logo: HTMLImageElement;
  popups: HTMLImageElement[];
};

type LiveState = { t: number; pointer: { u: number; v: number } | null; video: HTMLVideoElement | null };

function paintCover(ctx: CanvasRenderingContext2D, L: Layout, a: Assets, f: Fonts) {
  const story = L.story;
  ctx.fillStyle = '#120b06';
  ctx.fillRect(0, 0, TEX_W, TEX_H);
  coverDraw(ctx, a.cover, a.cover.naturalWidth, a.cover.naturalHeight, 0, 0, TEX_W, TEX_H, 1, 0.48);
  const top = ctx.createLinearGradient(0, 0, 0, TEX_H * 0.5);
  top.addColorStop(0, 'rgba(10,6,3,0.92)');
  top.addColorStop(1, 'rgba(10,6,3,0)');
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, TEX_W, TEX_H * 0.5);
  const bot = ctx.createLinearGradient(0, TEX_H * 0.55, 0, TEX_H);
  bot.addColorStop(0, 'rgba(10,6,3,0)');
  bot.addColorStop(1, 'rgba(10,6,3,0.95)');
  ctx.fillStyle = bot;
  ctx.fillRect(0, TEX_H * 0.55, TEX_W, TEX_H * 0.45);

  ctx.strokeStyle = 'rgba(222,223,66,0.75)';
  ctx.lineWidth = 3;
  ctx.strokeRect(40, 40, TEX_W - 80, TEX_H - 80);

  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = `600 30px ${f.sans}`;
  spaced(ctx, L.series, TEX_W / 2, 150, 8, 'center');
  ctx.fillStyle = '#f4e7cd';
  ctx.font = `54px ${f.serif}, 'Noto Sans Javanese', serif`;
  ctx.fillText(story.javaneseTitle ?? '', TEX_W / 2, 250);
  // "Lakon Semar Mbangun Kayangan" → "Semar Mbangun Kayangan"; shrink until it fits three lines
  const name = story.title.replace(/^(Lakon|Kisah)\s+/, '').replace(/\s*\(.*\)\s*$/, '');
  let size = 104;
  let lines: string[] = [];
  for (; size >= 64; size -= 4) {
    ctx.font = `italic 700 ${size}px ${f.display}`;
    lines = wrap(ctx, name, TEX_W - 2 * MARGIN);
    if (lines.length <= 3) break;
  }
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 24;
  lines.forEach((l, i) => ctx.fillText(l, TEX_W / 2, 390 + i * size * 1.06));
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#f4e7cd';
  ctx.font = `italic 40px ${f.display}`;
  const tl = wrap(ctx, story.tagline, TEX_W - 2 * MARGIN - 40);
  tl.forEach((l, i) => ctx.fillText(l, TEX_W / 2, TEX_H - 250 + i * 54));
  ctx.fillStyle = GOLD;
  ctx.font = `600 26px ${f.sans}`;
  spaced(ctx, `WAYANG JAWI  •  ${story.readingTime.toUpperCase()}`, TEX_W / 2, TEX_H - 110, 5, 'center');
}

function paintPurwaka(ctx: CanvasRenderingContext2D, story: WayangStoryItem, f: Fonts) {
  paper(ctx, 1, f);
  ctx.textAlign = 'center';
  ctx.fillStyle = RUST;
  ctx.font = `600 28px ${f.sans}`;
  spaced(ctx, 'PURWAKA', TEX_W / 2, 190, 9, 'center');
  ctx.fillStyle = INK;
  ctx.font = `italic 700 74px ${f.display}`;
  ctx.fillText('Pambuka', TEX_W / 2, 290);
  divider(ctx, 340);

  let after = 340;
  if (story.sulukOpening) {
    const suluk = story.sulukOpening.replace(/^[^•]*•\s*/, '').replace(/[“”"]/g, '');
    ctx.font = `italic 44px ${f.display}`;
    ctx.fillStyle = SEPIA;
    const sl = wrap(ctx, `“${suluk}”`, TEX_W - 2 * MARGIN - 40);
    sl.forEach((l, i) => ctx.fillText(l, TEX_W / 2, 430 + i * 64));
    after = 430 + sl.length * 64 + 10;
    divider(ctx, after, 200);
  }

  bodyText(ctx, [story.synopsis], f, MARGIN, after + 50, TEX_W - 2 * MARGIN, TEX_H - 150, { size: 40, minSize: 34, dropCap: true });
}

function paintCast(ctx: CanvasRenderingContext2D, L: Layout, a: Assets, f: Fonts) {
  const { story, cfg } = L;
  paper(ctx, 2, f);
  ctx.textAlign = 'center';
  ctx.fillStyle = RUST;
  ctx.font = `600 28px ${f.sans}`;
  spaced(ctx, 'PARA PELAKU', TEX_W / 2, 190, 9, 'center');
  ctx.fillStyle = INK;
  ctx.font = `italic 700 66px ${f.display}`;
  ctx.fillText(cfg.castTitle, TEX_W / 2, 285);
  divider(ctx, 330);

  const n = cfg.cast.length;
  // a single tokoh gets one large card; otherwise two per row with a lone last card centred
  const solo = n === 1;
  const gw = solo ? 640 : (TEX_W - 2 * MARGIN - 40) / 2;
  const dh = solo ? 640 : n <= 2 ? 540 : 290; // puppet height (3–4 tokoh leave room for three "Juga tampil" lines)
  const gh = dh + 110; // picture + name + role
  cfg.cast.forEach((c, i) => {
    const lone = i === n - 1 && n % 2 === 1;
    const x = lone ? (TEX_W - gw) / 2 : MARGIN + (i % 2) * (gw + 40);
    const y = 380 + Math.floor(i / 2) * (gh + 30);
    const img = a.cast[i];
    // the puppet alone, standing on the paper like a printed illustration
    const k = Math.min(gw / img.naturalWidth, dh / img.naturalHeight);
    const w = img.naturalWidth * k;
    const h = img.naturalHeight * k;
    const px = x + (gw - w) / 2;
    const py = y + dh - h;
    // soft shadow behind the silhouette so dark puppets keep their edge on the cream paper
    ctx.save();
    ctx.shadowColor = 'rgba(60,32,10,0.45)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetX = 8;
    ctx.shadowOffsetY = 6;
    ctx.drawImage(img, px, py, w, h);
    ctx.restore();
    // a thin ground line with a small diamond, under the feet
    const gy = y + dh + 8;
    ctx.strokeStyle = 'rgba(122,79,40,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + gw * 0.2, gy);
    ctx.lineTo(x + gw / 2 - 12, gy);
    ctx.moveTo(x + gw / 2 + 12, gy);
    ctx.lineTo(x + gw * 0.8, gy);
    ctx.stroke();
    ctx.save();
    ctx.translate(x + gw / 2, gy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = RUST;
    ctx.fillRect(-5, -5, 10, 10);
    ctx.restore();
    ctx.fillStyle = INK;
    ctx.font = `italic 700 ${solo ? 48 : 40}px ${f.display}`;
    ctx.fillText(c.name, x + gw / 2, y + dh + 58);
    ctx.fillStyle = SEPIA;
    ctx.font = `${solo ? 32 : 28}px ${f.display}`;
    ctx.fillText(c.role, x + gw / 2, y + dh + 94);
  });

  const pictured = (who: string) => cfg.cast.some((c) => who.includes(c.name) || c.name.includes(who.split(' (')[0]));
  const others = story.supportingCharacters.filter((who) => !pictured(who));
  if (others.length) {
    ctx.fillStyle = INK;
    ctx.font = `30px ${f.display}`;
    const y0 = 380 + Math.ceil(n / 2) * (gh + 30) + 10;
    const lines = wrap(ctx, `Juga tampil: ${others.join(', ')}.`, TEX_W - 2 * MARGIN);
    lines.slice(0, Math.floor((TEX_H - 110 - y0) / 42) + 1).forEach((l, i) => ctx.fillText(l, TEX_W / 2, y0 + i * 42));
  }
}

function splitActTitle(title: string) {
  // "Adegan I: Pathet Nem — Pusaka yang Diperebutkan"
  const [head, name] = title.split(' — ');
  return { eyebrow: head.replace(':', ' ·').toUpperCase(), name: name ?? head };
}

function paintActText(ctx: CanvasRenderingContext2D, act: WayangStoryItem['acts'][number], pageNo: number, f: Fonts) {
  paper(ctx, pageNo, f);
  const { eyebrow, name } = splitActTitle(act.actTitle);
  ctx.textAlign = 'left';
  ctx.fillStyle = RUST;
  ctx.font = `600 28px ${f.sans}`;
  spaced(ctx, eyebrow, MARGIN, 180, 6);
  ctx.fillStyle = INK;
  ctx.font = `italic 700 64px ${f.display}`;
  const tl = wrap(ctx, name, TEX_W - 2 * MARGIN);
  tl.forEach((l, i) => ctx.fillText(l, MARGIN, 270 + i * 76));
  let y = 270 + (tl.length - 1) * 76 + 56;
  if (act.sceneSetting) {
    ctx.fillStyle = SEPIA;
    ctx.font = `italic 34px ${f.display}`;
    const sl = wrap(ctx, act.sceneSetting, TEX_W - 2 * MARGIN);
    sl.forEach((l, i) => ctx.fillText(l, MARGIN, y + i * 46));
    y += sl.length * 46;
  }
  ctx.strokeStyle = 'rgba(122,79,40,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(MARGIN, y + 6);
  ctx.lineTo(MARGIN + 160, y + 6);
  ctx.stroke();
  const paras = act.content.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  bodyText(ctx, paras, f, MARGIN, y + 40, TEX_W - 2 * MARGIN, TEX_H - 140, { size: 40, minSize: 33, dropCap: true });
}

type Mote = { x: number; y: number; r: number; s: number; p: number };
function makeMotes(n: number, seed: number): Mote[] {
  let z = seed;
  const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  return Array.from({ length: n }, () => ({ x: rnd(), y: rnd(), r: 3 + rnd() * 9, s: 0.01 + rnd() * 0.03, p: rnd() * Math.PI * 2 }));
}
const MOOD_LIGHT: Record<MagazineMood, string> = { village: '255,214,140', cosmic: '255,246,215', dawn: '255,200,120', forest: '220,235,160' };

function paintVisual(ctx: CanvasRenderingContext2D, L: Layout, idx: number, act: WayangStoryItem['acts'][number], a: Assets, f: Fonts, live: LiveState) {
  const v = L.cfg.visuals[idx];
  const t = live.t;
  ctx.fillStyle = '#0b0604';
  ctx.fillRect(0, 0, TEX_W, TEX_H);
  const vid = live.video;
  if (vid && vid.readyState >= 2) {
    coverDraw(ctx, vid, vid.videoWidth, vid.videoHeight, 0, 0, TEX_W, TEX_H, 1, v.focusX);
  } else {
    const img = a.visuals[idx];
    const zoom = 1.04 + 0.05 * (0.5 - 0.5 * Math.cos(t * 0.12));
    coverDraw(ctx, img, img.naturalWidth, img.naturalHeight, 0, 0, TEX_W, TEX_H, zoom, v.focusX + Math.sin(t * 0.07) * 0.05);
  }
  const rgb = MOOD_LIGHT[v.mood];

  // Kahyangan: a slow breathing glow
  if (v.mood === 'cosmic') {
    const pulse = 0.35 + 0.25 * Math.sin(t * 1.4);
    const g = ctx.createRadialGradient(TEX_W / 2, TEX_H * 0.42, 0, TEX_W / 2, TEX_H * 0.42, TEX_W * 0.75);
    g.addColorStop(0, `rgba(255,252,235,${pulse})`);
    g.addColorStop(1, 'rgba(255,252,235,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, TEX_W, TEX_H);
  }

  // Drifting motes
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const m of L.motes[idx]) {
    const y = (((m.y - t * m.s) % 1) + 1) % 1;
    const x = m.x + Math.sin(t * 0.6 + m.p) * 0.015;
    const alpha = 0.25 + 0.35 * Math.sin(t * 1.3 + m.p) ** 2;
    const g = ctx.createRadialGradient(x * TEX_W, y * TEX_H, 0, x * TEX_W, y * TEX_H, m.r * 2.4);
    g.addColorStop(0, `rgba(${rgb},${alpha})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x * TEX_W - m.r * 3, y * TEX_H - m.r * 3, m.r * 6, m.r * 6);
  }
  ctx.restore();

  // Blencong light that follows the pointer
  if (live.pointer) {
    const px = live.pointer.u * TEX_W;
    const py = live.pointer.v * TEX_H;
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    const g = ctx.createRadialGradient(px, py, 0, px, py, TEX_W * 0.55);
    g.addColorStop(0, `rgba(${rgb},0.85)`);
    g.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, TEX_W, TEX_H);
    ctx.restore();
  }

  // Caption plate: at the bottom, or at the top when a pop-up figure stands on the lower page
  const top = (L.cfg.popups ?? []).some((p) => p.act === idx && p.captionTop);
  const grad = top ? ctx.createLinearGradient(0, TEX_H * 0.45, 0, 0) : ctx.createLinearGradient(0, TEX_H * 0.55, 0, TEX_H);
  grad.addColorStop(0, 'rgba(8,5,3,0)');
  grad.addColorStop(1, 'rgba(8,5,3,0.94)');
  ctx.fillStyle = grad;
  if (top) ctx.fillRect(0, 0, TEX_W, TEX_H * 0.45);
  else ctx.fillRect(0, TEX_H * 0.55, TEX_W, TEX_H * 0.45);
  const base = top ? 205 : TEX_H - 330; // eyebrow baseline
  ctx.strokeStyle = 'rgba(222,223,66,0.6)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(40, 40, TEX_W - 80, TEX_H - 80);

  const { eyebrow, name } = splitActTitle(act.actTitle);
  ctx.textAlign = 'left';
  ctx.fillStyle = GOLD;
  ctx.font = `600 28px ${f.sans}`;
  spaced(ctx, eyebrow, MARGIN, base, 6);
  ctx.fillStyle = '#f7ecd6';
  ctx.font = `italic 700 58px ${f.display}`;
  const nl = wrap(ctx, name, TEX_W - 2 * MARGIN);
  nl.forEach((l, i) => ctx.fillText(l, MARGIN, base + 75 + i * 68));
  if (act.sceneSetting) {
    ctx.fillStyle = '#d9c7a3';
    ctx.font = `italic 32px ${f.display}`;
    const sl = wrap(ctx, act.sceneSetting, TEX_W - 2 * MARGIN);
    sl.slice(0, 2).forEach((l, i) => ctx.fillText(l, MARGIN, base + 75 + nl.length * 68 + 4 + i * 42));
  }
}

function paintPitutur(ctx: CanvasRenderingContext2D, story: WayangStoryItem, pageNo: number, f: Fonts) {
  ctx.fillStyle = '#1a110a';
  ctx.fillRect(0, 0, TEX_W, TEX_H);
  const g = ctx.createRadialGradient(TEX_W / 2, TEX_H * 0.4, 0, TEX_W / 2, TEX_H * 0.4, TEX_H * 0.7);
  g.addColorStop(0, 'rgba(222,170,80,0.28)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, TEX_W, TEX_H);
  ctx.strokeStyle = 'rgba(222,223,66,0.55)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(40, 40, TEX_W - 80, TEX_H - 80);

  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = `600 28px ${f.sans}`;
  spaced(ctx, 'PITUTUR LUHUR', TEX_W / 2, 230, 9, 'center');
  ctx.font = `italic 700 160px ${f.display}`;
  ctx.fillStyle = 'rgba(222,223,66,0.35)';
  ctx.fillText('“', TEX_W / 2, 420);
  ctx.fillStyle = '#f7ecd6';
  ctx.font = `italic 700 58px ${f.display}`;
  const q = wrap(ctx, story.pituturLuhur.javaneseQuote, TEX_W - 2 * MARGIN - 20);
  q.forEach((l, i) => ctx.fillText(l, TEX_W / 2, 470 + i * 78));
  let y = 470 + q.length * 78 + 30;
  ctx.strokeStyle = 'rgba(222,223,66,0.5)';
  ctx.beginPath();
  ctx.moveTo(TEX_W / 2 - 120, y);
  ctx.lineTo(TEX_W / 2 + 120, y);
  ctx.stroke();
  y += 80;
  ctx.fillStyle = '#d9c7a3';
  ctx.font = `italic 40px ${f.display}`;
  const tr = wrap(ctx, story.pituturLuhur.translation, TEX_W - 2 * MARGIN - 20);
  tr.forEach((l, i) => ctx.fillText(l, TEX_W / 2, y + i * 58));
  ctx.fillStyle = 'rgba(244,231,205,0.6)';
  ctx.font = `italic 30px ${f.display}`;
  ctx.fillText(`— ${pageNo} —`, TEX_W / 2, TEX_H - 84);
}

function paintMakna(ctx: CanvasRenderingContext2D, L: Layout, pageNo: number, f: Fonts) {
  const story = L.story;
  paper(ctx, pageNo, f);
  ctx.textAlign = 'center';
  ctx.fillStyle = RUST;
  ctx.font = `600 28px ${f.sans}`;
  spaced(ctx, 'MAKNA LAKON', TEX_W / 2, 190, 9, 'center');
  ctx.fillStyle = INK;
  ctx.font = `italic 700 74px ${f.display}`;
  ctx.fillText(L.cfg.maknaTitle, TEX_W / 2, 290);
  divider(ctx, 340);
  const end = bodyText(
    ctx,
    [story.culturalSignificance ?? '', story.pituturLuhur.moralLesson].filter(Boolean),
    f,
    MARGIN,
    390,
    TEX_W - 2 * MARGIN,
    TEX_H - 380,
    { size: 40, minSize: 34, dropCap: true },
  );
  divider(ctx, end + 60, 220);
}

/** Clickable areas on the sources page, in canvas px; filled when that page is painted. */
type LinkRect = { x: number; y: number; w: number; h: number; href: string };
const sourceLinks: LinkRect[] = [];

function paintSumber(ctx: CanvasRenderingContext2D, story: WayangStoryItem, pageNo: number, f: Fonts) {
  paper(ctx, pageNo, f);
  ctx.textAlign = 'center';
  ctx.fillStyle = RUST;
  ctx.font = `600 28px ${f.sans}`;
  spaced(ctx, 'PUSTAKA ACUAN', TEX_W / 2, 170, 9, 'center');
  ctx.fillStyle = INK;
  ctx.font = `italic 700 64px ${f.display}`;
  ctx.fillText('Sumber', TEX_W / 2, 250);
  divider(ctx, 290);
  const refs = story.references ?? [];
  const maxW = TEX_W - 2 * MARGIN - 56;
  // shrink together until every entry fits above the footer
  for (let size = 34; size >= 28; size -= 1) {
    const lh = size * 1.32;
    ctx.font = `${size}px ${f.display}`;
    const blocks = refs.map((r) => {
      ctx.font = `700 ${size}px ${f.display}`;
      const head = wrap(ctx, r.label, maxW);
      ctx.font = `${size}px ${f.display}`;
      const body = wrap(ctx, r.detail, maxW);
      ctx.font = `italic ${size - 2}px ${f.display}`;
      const url = wrap(ctx, r.url, maxW);
      return { head, body, url };
    });
    const total = blocks.reduce((h, b) => h + (b.head.length + b.body.length + b.url.length) * lh + size * 0.5, 0);
    if (330 + total > TEX_H - 130 && size > 28) continue;
    let y = 330 + size;
    ctx.textAlign = 'left';
    sourceLinks.length = 0;
    blocks.forEach((b, i) => {
      const top = y - size;
      ctx.fillStyle = RUST;
      ctx.font = `700 ${size}px ${f.display}`;
      ctx.fillText(`${i + 1}.`, MARGIN, y);
      ctx.fillStyle = INK;
      b.head.forEach((l) => {
        ctx.fillText(l, MARGIN + 56, y);
        y += lh;
      });
      ctx.font = `${size}px ${f.display}`;
      b.body.forEach((l) => {
        ctx.fillText(l, MARGIN + 56, y);
        y += lh;
      });
      ctx.fillStyle = '#2f5d8a';
      ctx.strokeStyle = 'rgba(47,93,138,0.55)';
      ctx.lineWidth = 2;
      ctx.font = `italic ${size - 2}px ${f.display}`;
      b.url.forEach((l) => {
        ctx.fillText(`${l} ↗`, MARGIN + 56, y);
        const w = ctx.measureText(`${l} ↗`).width;
        ctx.beginPath();
        ctx.moveTo(MARGIN + 56, y + 5);
        ctx.lineTo(MARGIN + 56 + w, y + 5);
        ctx.stroke();
        y += lh;
      });
      // the whole entry is the click target, not just the thin url line
      sourceLinks.push({ x: MARGIN - 10, y: top - 6, w: TEX_W - 2 * MARGIN + 20, h: y - top, href: refs[i].href });
      y += size * 0.5;
    });
    return;
  }
}

function paintCatatan(ctx: CanvasRenderingContext2D, story: WayangStoryItem, pageNo: number, f: Fonts) {
  paper(ctx, pageNo, f);
  ctx.textAlign = 'center';
  ctx.fillStyle = RUST;
  ctx.font = `600 28px ${f.sans}`;
  spaced(ctx, 'CATATAN VERSI', TEX_W / 2, 190, 9, 'center');
  ctx.fillStyle = INK;
  ctx.font = `italic 700 74px ${f.display}`;
  ctx.fillText('Tentang Sanggit', TEX_W / 2, 290);
  divider(ctx, 340);
  const end = bodyText(ctx, (story.versionNote ?? '').split(/(?<=\.)\s+(?=Kalimat)/), f, MARGIN, 390, TEX_W - 2 * MARGIN, TEX_H - 340, {
    size: 38,
    minSize: 32,
    dropCap: true,
  });
  divider(ctx, end + 60, 220);
  ctx.textAlign = 'center';
  ctx.fillStyle = SEPIA;
  ctx.font = `italic 700 64px ${f.display}`;
  ctx.fillText('Tancep Kayon', TEX_W / 2, end + 170);
  ctx.font = `italic 32px ${f.display}`;
  ctx.fillText('Lakon tamat, gunungan ditancapkan.', TEX_W / 2, end + 222);
}

function paintBack(ctx: CanvasRenderingContext2D, series: string, logo: HTMLImageElement, f: Fonts) {
  ctx.fillStyle = '#21140b';
  ctx.fillRect(0, 0, TEX_W, TEX_H);
  ctx.save();
  ctx.globalAlpha = 0.06;
  ctx.fillStyle = ctx.createPattern(noise(), 'repeat')!;
  ctx.fillRect(0, 0, TEX_W, TEX_H);
  ctx.restore();
  ctx.strokeStyle = 'rgba(222,223,66,0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(40, 40, TEX_W - 80, TEX_H - 80);
  // inner rule
  ctx.strokeStyle = 'rgba(222,223,66,0.25)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(58, 58, TEX_W - 116, TEX_H - 116);

  // Wayang Jawi gunungan logo with a soft blencong halo
  const cx = TEX_W / 2;
  const cy = 610;
  const halo = ctx.createRadialGradient(cx, cy, 20, cx, cy, 420);
  halo.addColorStop(0, 'rgba(222,190,90,0.30)');
  halo.addColorStop(1, 'rgba(222,190,90,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, TEX_W, TEX_H);
  const size = 560;
  ctx.save();
  ctx.shadowColor = 'rgba(222,223,66,0.45)';
  ctx.shadowBlur = 40;
  ctx.drawImage(logo, cx - size / 2, cy - size / 2, size, size);
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = `italic 700 92px ${f.display}`;
  ctx.fillText('Wayang Jawi', cx, 1010);
  ctx.strokeStyle = 'rgba(222,223,66,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 150, 1060);
  ctx.lineTo(cx - 20, 1060);
  ctx.moveTo(cx + 20, 1060);
  ctx.lineTo(cx + 150, 1060);
  ctx.stroke();
  ctx.save();
  ctx.translate(cx, 1060);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = GOLD;
  ctx.fillRect(-7, -7, 14, 14);
  ctx.restore();
  ctx.fillStyle = '#d9c7a3';
  ctx.font = `italic 38px ${f.display}`;
  ctx.fillText('Pustaka Kisah • Sastra Pedalangan', cx, 1130);
  ctx.fillStyle = 'rgba(217,199,163,0.6)';
  ctx.font = `600 24px ${f.sans}`;
  spaced(ctx, series, cx, TEX_H - 130, 7, 'center');
}

// ── Side registry ───────────────────────────────────────────────────────────
type SideDef = { animated: boolean; visual?: number; paint: (ctx: CanvasRenderingContext2D, live: LiveState) => void; sr: string };

function buildSides(L: Layout, a: Assets, f: Fonts): SideDef[] {
  const story = L.story;
  const acts = story.acts;
  const actPages: SideDef[] = acts.flatMap((act, i) => [
    { animated: true, visual: i, paint: (c, l) => paintVisual(c, L, i, act, a, f, l), sr: `Ilustrasi ${act.actTitle}` },
    { animated: false, paint: (c) => paintActText(c, act, 4 + 2 * i, f), sr: `${act.actTitle}. ${act.sceneSetting ?? ''}. ${act.content}` },
  ]);
  const after = 3 + 2 * acts.length; // page number of the pitutur page
  const refs = (story.references ?? []).map((r, i) => `${i + 1}. ${r.label}: ${r.detail} (${r.url})`).join(' ');
  return [
    { animated: false, paint: (c) => paintCover(c, L, a, f), sr: `${story.title}. ${story.tagline}` },
    { animated: false, paint: (c) => paintPurwaka(c, story, f), sr: `${story.sulukOpening}. ${story.synopsis}` },
    { animated: false, paint: (c) => paintCast(c, L, a, f), sr: `Para pelaku: ${L.cfg.cast.map((c) => `${c.name}, ${c.role}`).join('; ')}. Juga tampil: ${story.supportingCharacters.join(', ')}.` },
    ...actPages,
    { animated: false, paint: (c) => paintPitutur(c, story, after, f), sr: `${story.pituturLuhur.javaneseQuote} — ${story.pituturLuhur.translation}` },
    { animated: false, paint: (c) => paintMakna(c, L, after + 1, f), sr: `${story.culturalSignificance ?? ''} ${story.pituturLuhur.moralLesson}` },
    { animated: false, paint: (c) => paintSumber(c, story, after + 2, f), sr: `Sumber: ${refs}` },
    { animated: false, paint: (c) => paintCatatan(c, story, after + 3, f), sr: story.versionNote ?? '' },
    { animated: false, paint: (c) => paintBack(c, L.series, a.logo, f), sr: 'Sampul belakang dengan logo gunungan Wayang Jawi.' },
  ];
}

/** Shade toward the spine so the spread reads as a bound book. Front sides bind on the left, back sides on the right. */
function gutter(ctx: CanvasRenderingContext2D, side: number) {
  const atLeft = side % 2 === 0;
  const x0 = atLeft ? 0 : TEX_W;
  const g = ctx.createLinearGradient(x0, 0, atLeft ? 90 : TEX_W - 90, 0);
  g.addColorStop(0, 'rgba(40,22,8,0.38)');
  g.addColorStop(1, 'rgba(40,22,8,0)');
  ctx.fillStyle = g;
  ctx.fillRect(atLeft ? 0 : TEX_W - 90, 0, 90, TEX_H);
}

const linkAt = (L: Layout, side: number, u: number, v: number) =>
  side === L.sumberSide
    ? sourceLinks.find((r) => u * TEX_W >= r.x && u * TEX_W <= r.x + r.w && v * TEX_H >= r.y && v * TEX_H <= r.y + r.h)
    : undefined;

const spreadOfSide = (s: number) => Math.floor((s + 1) / 2);
const sidesOfSpread = (L: Layout, k: number) => [k > 0 ? 2 * k - 1 : -1, k < L.sheets ? 2 * k : -1];

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = src;
  });
}

// Gentle lift, steady glide, soft landing (sine peaks at ~1.6× average speed vs 3× for cubic).
const easeInOut = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * x);
const easeOutBack = (x: number) => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;

// ── Component ───────────────────────────────────────────────────────────────
export default function StoryMagazine({ slug }: { slug: string }) {
  const story = getStoryBySlug(slug)!;
  const cfg = getMagazine(slug)!;
  const L = useMemo(() => buildLayout(story, cfg), [story, cfg]);
  const mountRef = useRef<HTMLDivElement>(null);
  const [spread, setSpread] = useState(0);
  const [focus, setFocus] = useState<'left' | 'right'>('right');
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [srText, setSrText] = useState('');
  const navRef = useRef<{ go: (dir: 1 | -1) => void } | null>(null);

  const go = useCallback((dir: 1 | -1) => navRef.current?.go(dir), []);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let disposed = false;
    let raf = 0;
    const cleanups: (() => void)[] = [];

    (async () => {
      const root = getComputedStyle(document.documentElement);
      const fonts: Fonts = {
        serif: root.getPropertyValue('--font-serif').trim() || 'serif',
        display: root.getPropertyValue('--font-playfair').trim() || 'Georgia, serif',
        sans: root.getPropertyValue('--font-sans').trim() || 'sans-serif',
      };
      let assets: Assets;
      try {
        await Promise.all([
          document.fonts.load(`italic 700 40px ${fonts.display}`),
          document.fonts.load(`40px ${fonts.display}`),
          document.fonts.load(`italic 40px ${fonts.display}`),
          document.fonts.load(`600 28px ${fonts.sans}`),
        ]).catch(() => undefined);
        const [cover, visuals, cast, logo, popups] = await Promise.all([
          loadImage(L.story.coverImage),
          Promise.all(L.cfg.visuals.map((v) => loadImage(v.image))),
          Promise.all(L.cfg.cast.map((c) => loadImage(c.image))),
          loadImage('/images/wayang-gunungan-logo.webp'),
          Promise.all((L.cfg.popups ?? []).map((p) => loadImage(p.src))),
        ]);
        assets = { cover, visuals, cast, logo, popups };
      } catch {
        if (!disposed) setFailed(true);
        return;
      }
      if (disposed) return;

      // Renderer
      const canvas = document.createElement('canvas');
      canvas.className = 'absolute inset-0 h-full w-full touch-none';
      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
      } catch {
        setFailed(true);
        return;
      }
      mount.appendChild(canvas);
      cleanups.push(() => {
        renderer.dispose();
        canvas.remove();
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.NoToneMapping;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        cancelAnimationFrame(raf);
        setFailed(true);
      });

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 50);
      scene.add(new THREE.AmbientLight(0xfff4e0, 1.55));
      const key = new THREE.DirectionalLight(0xffe2b0, 1.25);
      key.position.set(-1.2, 2.2, 3.5);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0xdedf42, 0.25);
      rim.position.set(2.5, -1, 1.5);
      scene.add(rim);

      const book = new THREE.Group();
      scene.add(book);

      // Soft contact shadow
      const shCanvas = document.createElement('canvas');
      shCanvas.width = shCanvas.height = 128;
      const shc = shCanvas.getContext('2d')!;
      const shg = shc.createRadialGradient(64, 64, 10, 64, 64, 64);
      shg.addColorStop(0, 'rgba(0,0,0,0.75)');
      shg.addColorStop(1, 'rgba(0,0,0,0)');
      shc.fillStyle = shg;
      shc.fillRect(0, 0, 128, 128);
      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(PW * 2.6, PH * 1.35),
        new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shCanvas), transparent: true, depthWrite: false }),
      );
      shadow.position.z = -0.06;
      book.add(shadow);

      // Sides (canvases + textures, created lazily)
      const sides = buildSides(L, assets, fonts);
      const sideTex: (THREE.CanvasTexture | null)[] = Array(sides.length).fill(null);
      const sideCtx: (CanvasRenderingContext2D | null)[] = Array(sides.length).fill(null);
      const sideVideo: (HTMLVideoElement | null)[] = Array(sides.length).fill(null);
      const sideVideoFailed: boolean[] = Array(sides.length).fill(false);
      // Paper-coloured stand-in, so a page whose texture is still being painted never flashes black.
      const blankCanvas = document.createElement('canvas');
      blankCanvas.width = blankCanvas.height = 4;
      const bctx = blankCanvas.getContext('2d')!;
      bctx.fillStyle = '#e9dbb9';
      bctx.fillRect(0, 0, 4, 4);
      const blank = new THREE.CanvasTexture(blankCanvas);
      blank.colorSpace = THREE.SRGBColorSpace;
      const live: LiveState = { t: 0, pointer: null, video: null };

      const makeTex = (s: number, mirrored: boolean) => {
        const c = document.createElement('canvas');
        c.width = TEX_W;
        c.height = TEX_H;
        const ctx = c.getContext('2d')!;
        live.pointer = null;
        live.video = null;
        sides[s].paint(ctx, live);
        if (s !== 0 && s !== sides.length - 1) gutter(ctx, s);
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = maxAniso;
        if (sides[s].animated) {
          // re-uploaded every frame: skip mipmap generation
          tex.generateMipmaps = false;
          tex.minFilter = THREE.LinearFilter;
        }
        if (mirrored) {
          tex.wrapS = THREE.RepeatWrapping;
          tex.repeat.x = -1;
          tex.offset.x = 1;
        }
        sideCtx[s] = ctx;
        sideTex[s] = tex;
        renderer.initTexture(tex); // upload now, not on the first frame of a flip
        return tex;
      };

      // Sheets
      type Sheet = { front: THREE.Mesh; back: THREE.Mesh; geo: THREE.BufferGeometry; p: number; from: number; to: number; start: number; dir: 1 | -1; hover: number; drawn: number };
      const sheets: Sheet[] = [];
      for (let i = 0; i < L.sheets; i++) {
        const geo = new THREE.PlaneGeometry(PW, PH, SEGMENTS, ROWS);
        geo.translate(PW / 2, 0, 0);
        const mat = (side: THREE.Side) =>
          new THREE.MeshStandardMaterial({ map: blank, side, roughness: 0.82, metalness: 0, emissive: new THREE.Color(0x000000) });
        const front = new THREE.Mesh(geo, mat(THREE.FrontSide));
        const back = new THREE.Mesh(geo, mat(THREE.BackSide));
        front.userData = { side: 2 * i };
        back.userData = { side: 2 * i + 1 };
        book.add(front, back);
        sheets.push({ front, back, geo, p: 0, from: 0, to: 0, start: 0, dir: 1, hover: 0, drawn: -1 });
      }
      const meshes = sheets.flatMap((s) => [s.front, s.back]);

      // Shadow a turning page casts on the stacks beneath it (dark at the spine, fading outward)
      const flipShadow = (atRight: boolean) => {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 4;
        const g = c.getContext('2d')!;
        const grad = atRight ? g.createLinearGradient(0, 0, 256, 0) : g.createLinearGradient(256, 0, 0, 0);
        grad.addColorStop(0, 'rgba(20,10,4,1)');
        grad.addColorStop(0.55, 'rgba(20,10,4,0.45)');
        grad.addColorStop(1, 'rgba(20,10,4,0)');
        g.fillStyle = grad;
        g.fillRect(0, 0, 256, 4);
        const tex = new THREE.CanvasTexture(c);
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(PW, PH),
          new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false }),
        );
        m.position.set(atRight ? PW / 2 : -PW / 2, 0, (L.sheets + 1) * 0.004 + 0.001);
        book.add(m);
        return m;
      };
      const shadowR = flipShadow(true);
      const shadowL = flipShadow(false);

      // Pop-up figures. Each stands on an act's illustration page (a back side, so a left page).
      const popups = (L.cfg.popups ?? []).map((cfg, n) => {
        const side = 3 + 2 * cfg.act;
        const sheet = Math.floor(side / 2);
        const tex = new THREE.Texture(assets.popups[n]);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = maxAniso;
        tex.needsUpdate = true;
        const w = cfg.w * PW;
        const h = cfg.h * PH;
        // pivot at the figure's centre (root sits at the feet), so tilting never dips it into the page
        const geo = new THREE.PlaneGeometry(w, h);
        const card = new THREE.Mesh(
          geo,
          new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide, roughness: 0.7, metalness: 0 }),
        );
        // soft drop shadow: the figure's silhouette, blurred and filled dark
        const img = assets.popups[n];
        const pad = 40;
        const sc = document.createElement('canvas');
        sc.width = img.naturalWidth + pad * 2;
        sc.height = img.naturalHeight + pad * 2;
        const sctx = sc.getContext('2d')!;
        sctx.filter = 'blur(16px)';
        sctx.drawImage(img, pad, pad);
        sctx.filter = 'none';
        sctx.globalCompositeOperation = 'source-in';
        sctx.fillStyle = '#120a04';
        sctx.fillRect(0, 0, sc.width, sc.height);
        const stex = new THREE.CanvasTexture(sc);
        const sgeo = new THREE.PlaneGeometry((w * sc.width) / img.naturalWidth, (h * sc.height) / img.naturalHeight);
        sgeo.translate(0, h / 2, 0);
        const shadow = new THREE.Mesh(
          sgeo,
          new THREE.MeshBasicMaterial({ map: stex, transparent: true, opacity: 0, depthWrite: false }),
        );
        const root = new THREE.Group();
        // left page: x runs from -PW (outer edge) to 0 (spine)
        root.position.set(-PW + cfg.u * PW, PH / 2 - cfg.v * PH, (sheet + 1) * 0.004 + 0.003);
        root.add(shadow, card);
        root.visible = false;
        book.add(root);
        card.position.y = h / 2;
        return { root, card, shadow, sheet, side, cfg, h, rise: 0, vel: 0, rx: 0, ry: 0 };
      });
      const LIFT = 0.05; // how far a figure floats off the page (world units; a page is 1 wide)

      // Paint textures for nearby spreads in idle time, one page per slot, ahead of the reader.
      const idle = (cb: () => void) =>
        typeof window.requestIdleCallback === 'function' ? window.requestIdleCallback(cb, { timeout: 400 }) : setTimeout(cb, 16);
      let warmQueue: number[] = [];
      let warming = false;
      const pump = () => {
        if (disposed) return;
        const s = warmQueue.shift();
        if (s === undefined) {
          warming = false;
          return;
        }
        if (!sideTex[s]) {
          const mat = meshes[s].material as THREE.MeshStandardMaterial;
          mat.map = makeTex(s, s % 2 === 1);
          mat.needsUpdate = true;
        }
        idle(pump);
      };
      const warm = (k: number) => {
        warmQueue = sides
          .map((_, s) => s)
          .filter((s) => !sideTex[s] && Math.abs(spreadOfSide(s) - k) <= 2)
          .sort((a, b) => Math.abs(spreadOfSide(a) - k) - Math.abs(spreadOfSide(b) - k));
        if (!warming) {
          warming = true;
          idle(pump);
        }
      };

      const ensureTextures = (k: number) => {
        for (let s = 0; s < sides.length; s++) {
          const near = Math.abs(spreadOfSide(s) - k) <= 1;
          const mesh = meshes[s];
          const mat = mesh.material as THREE.MeshStandardMaterial;
          if (near && !sideTex[s]) {
            mat.map = makeTex(s, s % 2 === 1);
            mat.needsUpdate = true;
          } else if (!near && sideTex[s] && Math.abs(spreadOfSide(s) - k) > 3) {
            sideTex[s]!.dispose();
            sideTex[s] = null;
            sideCtx[s] = null;
            mat.map = blank;
            mat.needsUpdate = true;
          }
        }
        warm(k);
      };

      const getVideo = (s: number) => {
        const vIdx = sides[s].visual;
        const src = vIdx === undefined ? undefined : L.cfg.visuals[vIdx].video;
        if (!src || sideVideoFailed[s]) return null;
        if (!sideVideo[s]) {
          const v = document.createElement('video');
          v.muted = true;
          v.loop = true;
          v.playsInline = true;
          v.preload = 'auto';
          v.addEventListener('error', () => {
            sideVideoFailed[s] = true;
            sideVideo[s] = null;
          });
          v.src = src;
          sideVideo[s] = v;
        }
        return sideVideo[s];
      };
      cleanups.push(() => sideVideo.forEach((v) => v && (v.pause(), v.removeAttribute('src'), v.load())));

      // Sheet shape: bend the strip around the spine
      const updateSheet = (i: number) => {
        const sh = sheets[i];
        const p = Math.min(1, Math.max(0, sh.p + sh.hover));
        if (p === sh.drawn) return; // resting sheets keep their geometry
        sh.drawn = p;
        const pos = sh.geo.attributes.position as THREE.BufferAttribute;
        const cols = SEGMENTS + 1;
        const ds = PW / SEGMENTS;
        const zRight = (L.sheets - i) * 0.004;
        const zLeft = (i + 1) * 0.004;
        const zBase = zRight + (zLeft - zRight) * p;
        const lift = Math.sin(Math.PI * p);
        // PlaneGeometry rows run top (r=0) → bottom (r=ROWS)
        for (let r = 0; r <= ROWS; r++) {
          const yN = 0.5 - r / ROWS; // +0.5 top, -0.5 bottom
          let x = 0;
          let z = 0;
          for (let c = 0; c < cols; c++) {
            if (c > 0) {
              const sN = (c - 0.5) / SEGMENTS;
              // curvature grows toward the free edge, plus a diagonal twist
              const lag = BEND * sN ** 1.5 + TWIST * sN * yN;
              const theta = Math.min(Math.PI, Math.max(0, Math.PI * p - sh.dir * lift * lag));
              x += Math.cos(theta) * ds;
              z += Math.sin(theta) * ds;
            }
            const idx = r * cols + c;
            pos.setX(idx, x);
            pos.setZ(idx, z + zBase);
          }
        }
        pos.needsUpdate = true;
        sh.geo.computeVertexNormals();
        sh.geo.computeBoundingSphere();
      };

      // Navigation state
      let k = 0;
      let focusSide: 'left' | 'right' = 'right';
      let isMobile = false;
      const setK = (nk: number) => {
        const target = Math.max(0, Math.min(L.spreads - 1, nk));
        if (target === k) return;
        const now = performance.now();
        // order sheets in the direction of travel so a multi-page jump fans out
        const order = target > k ? sheets.map((_, i) => i) : sheets.map((_, i) => L.sheets - 1 - i);
        let n = 0;
        for (const i of order) {
          const sh = sheets[i];
          const to = i < target ? 1 : 0;
          if (sh.to === to) continue;
          const busy = sheets.some((o) => o !== sh && now - o.start < FLIP_MS * 0.5);
          sh.from = sh.p;
          sh.to = to;
          sh.start = now + (busy ? STAGGER_MS : 0) + n * STAGGER_MS;
          sh.dir = to > sh.from ? 1 : -1;
          n++;
        }
        k = target;
        ensureTextures(k);
        setSpread(k);
        const [l, r] = sidesOfSpread(L, k);
        setSrText([l, r].filter((s) => s >= 0).map((s) => sides[s].sr).join(' '));
      };
      const step = (dir: 1 | -1) => {
        if (isMobile) {
          // read one page at a time: left page, then right page, then flip
          const [l, r] = sidesOfSpread(L, k);
          if (dir === 1) {
            if (focusSide === 'left' && r >= 0) return setFocusBoth('right');
            setK(k + 1);
            setFocusBoth(sidesOfSpread(L, k)[0] >= 0 ? 'left' : 'right');
          } else {
            if (focusSide === 'right' && l >= 0) return setFocusBoth('left');
            setK(k - 1);
            setFocusBoth(sidesOfSpread(L, k)[1] >= 0 ? 'right' : 'left');
          }
        } else setK(k + dir);
      };
      const setFocusBoth = (f: 'left' | 'right') => {
        focusSide = f;
        setFocus(f);
      };
      navRef.current = { go: step };
      ensureTextures(0);
      setSrText(sides[0].sr);

      // Layout / camera fit
      let wpp = 0.002;
      let camY = 0;
      let dist = 4;
      const resize = () => {
        const vw = mount.clientWidth;
        const vh = mount.clientHeight;
        isMobile = vw < 768;
        setMobile(isMobile);
        const top = isMobile ? 86 : 104;
        const bottom = isMobile ? 92 : 96;
        const availH = vh - top - bottom;
        const pageHpx = isMobile
          ? Math.min(availH, (vw - 44) / (1 - 2 * MARGIN_FRAC) / ASPECT)
          : Math.min(availH, (vw - 96) / (2 * ASPECT));
        wpp = PH / pageHpx;
        dist = (vh * wpp) / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        camY = ((top - bottom) / 2) * wpp;
        camera.aspect = vw / vh;
        camera.updateProjectionMatrix();
        renderer.setSize(vw, vh, false);
        if (!isMobile) setFocusBoth('right');
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(mount);
      cleanups.push(() => ro.disconnect());

      // Pointer: hover, orbit drag, click / swipe to flip
      const raycaster = new THREE.Raycaster();
      const ndc = new THREE.Vector2();
      let hoverSide = -1;
      let hoverHalf: 'left' | 'right' | null = null;
      let drag: { x: number; y: number; t: number; rx: number; ry: number; moved: boolean } | null = null;
      const orbit = { rx: 0, ry: 0, trx: 0, try: 0 };

      const pick = (e: PointerEvent) => {
        const r = canvas.getBoundingClientRect();
        ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        raycaster.setFromCamera(ndc, camera);
        const hit = raycaster.intersectObjects(meshes, false)[0];
        if (!hit) return null;
        const side = hit.object.userData.side as number;
        const local = book.worldToLocal(hit.point.clone());
        const uv = hit.uv!;
        return { side, half: (local.x < 0 ? 'left' : 'right') as 'left' | 'right', u: side % 2 === 1 ? 1 - uv.x : uv.x, v: 1 - uv.y };
      };

      const onMove = (e: PointerEvent) => {
        if (drag) {
          const dx = e.clientX - drag.x;
          const dy = e.clientY - drag.y;
          if (Math.hypot(dx, dy) > 6) drag.moved = true;
          if (!isMobile && drag.moved) {
            orbit.try = THREE.MathUtils.clamp(drag.ry + dx * 0.004, -0.45, 0.45);
            orbit.trx = THREE.MathUtils.clamp(drag.rx + dy * 0.003, -0.3, 0.3);
          }
          return;
        }
        const h = pick(e);
        hoverSide = h?.side ?? -1;
        hoverHalf = h?.half ?? null;
        live.pointer = h ? { u: h.u, v: h.v } : null;
        const overLink = h && !isMobile ? linkAt(L, h.side, h.u, h.v) : undefined;
        canvas.style.cursor = h ? 'pointer' : 'grab';
        canvas.title = overLink ? `Buka sumber: ${overLink.href}` : '';
      };
      const onDown = (e: PointerEvent) => {
        canvas.setPointerCapture(e.pointerId);
        drag = { x: e.clientX, y: e.clientY, t: performance.now(), rx: orbit.trx, ry: orbit.try, moved: false };
        canvas.style.cursor = 'grabbing';
      };
      const onUp = (e: PointerEvent) => {
        if (!drag) return;
        const d = drag;
        drag = null;
        canvas.style.cursor = 'grab';
        const dx = e.clientX - d.x;
        if (isMobile && Math.abs(dx) > 40) return step(dx < 0 ? 1 : -1);
        if (d.moved) {
          // ease back to a readable, face-on angle
          orbit.trx = 0;
          orbit.try = 0;
          return;
        }
        const h = pick(e);
        if (!h) return;
        // only a page lying open (not mid-flip) can be clicked through to a source
        const link = sheets.every((sh) => sh.p === sh.to) ? linkAt(L, h.side, h.u, h.v) : undefined;
        if (link) {
          window.open(link.href, '_blank', 'noopener,noreferrer');
          return;
        }
        if (isMobile) step(h.half === 'right' ? 1 : -1);
        else setK(k + (h.half === 'right' ? 1 : -1));
      };
      const onLeave = () => {
        hoverSide = -1;
        hoverHalf = null;
        live.pointer = null;
      };
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerdown', onDown);
      canvas.addEventListener('pointerup', onUp);
      canvas.addEventListener('pointerleave', onLeave);
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'ArrowLeft') step(-1);
      };
      window.addEventListener('keydown', onKey);
      cleanups.push(() => window.removeEventListener('keydown', onKey));

      // Loop
      const t0 = performance.now();
      let lastPaint = 0;
      let lastNow = performance.now();
      let camX = PW / 2;
      const highlight = new THREE.Color(0xdedf42).multiplyScalar(0.06);
      const black = new THREE.Color(0x000000);
      const tick = (now: number) => {
        raf = requestAnimationFrame(tick);
        const t = (now - t0) / 1000;
        const dt = Math.min(0.1, (now - lastNow) / 1000);
        lastNow = now;

        // Entrance: drop & settle
        const e = Math.min(1, t / 1.5);
        const eb = easeOutBack(e);
        book.position.y = (1 - eb) * 0.9;
        const float = Math.sin(t * 0.8) * 0.006;

        // Orbit easing
        orbit.rx += (orbit.trx - orbit.rx) * 0.08;
        orbit.ry += (orbit.try - orbit.ry) * 0.08;
        book.rotation.x = (1 - e) * -0.9 + orbit.rx + float;
        book.rotation.y = orbit.ry + Math.sin(t * 0.5) * 0.008;

        // Flip animation + hover peel on the page under the pointer
        let flipping = false;
        let shadeR = 0;
        let shadeL = 0;
        const restingLeft = sheets.filter((o) => o.to === 1 && o.p === 1).length;
        const restingRight = sheets.filter((o) => o.to === 0 && o.p === 0).length;
        sheets.forEach((sh, i) => {
          const prog = Math.min(1, Math.max(0, (now - sh.start) / FLIP_MS));
          sh.p = sh.from + (sh.to - sh.from) * easeInOut(prog);
          if (prog < 1) {
            flipping = true;
            const lift = Math.sin(Math.PI * sh.p);
            // the page darkens whichever stack it is hovering over
            shadeR = Math.max(shadeR, lift * (1 - sh.p));
            shadeL = Math.max(shadeL, lift * sh.p);
          }
          const peelTarget =
            !isMobile && !drag && sh.p === sh.to && hoverHalf
              ? hoverHalf === 'right' && i === k && sh.to === 0
                ? 0.035
                : hoverHalf === 'left' && i === k - 1 && sh.to === 1 && !L.popupSheets.has(i) // a lifted page would cut through its relief figure
                  ? -0.035
                  : 0
              : 0;
          if (peelTarget !== 0 && sh.p === sh.to) sh.dir = peelTarget > 0 ? 1 : -1;
          sh.hover += (peelTarget - sh.hover) * (1 - Math.exp(-dt * 10));
          if (Math.abs(peelTarget - sh.hover) < 1e-4) sh.hover = peelTarget;
          updateSheet(i);
          const hovered = (s: number) => s === hoverSide && !isMobile;
          (sh.front.material as THREE.MeshStandardMaterial).emissive.lerp(hovered(2 * i) ? highlight : black, 0.15);
          (sh.back.material as THREE.MeshStandardMaterial).emissive.lerp(hovered(2 * i + 1) ? highlight : black, 0.15);
        });

        (shadowR.material as THREE.MeshBasicMaterial).opacity = restingRight > 0 ? shadeR * 0.55 : 0;
        (shadowL.material as THREE.MeshBasicMaterial).opacity = restingLeft > 0 ? shadeL * 0.55 : 0;

        // Pop-ups rise only while their spread lies fully open, and sink back before a page sweeps over them.
        const smooth = (a: number, b: number, x: number) => {
          const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
          return t * t * (3 - 2 * t);
        };
        for (const pop of popups) {
          const own = sheets[pop.sheet];
          const next = sheets[pop.sheet + 1];
          const open = smooth(0.88, 1, own.p) * (next ? smooth(0.88, 1, 1 - next.p) : 1);
          const target = open > 0.99 ? 1 : 0;
          // springy rise (slight overshoot), quick fold
          const k = target ? 90 : 260;
          const c = target ? 11 : 32;
          pop.vel += (k * (target - pop.rise) - c * pop.vel) * dt;
          pop.rise += pop.vel * dt;
          if (!target && pop.rise < 0.002) {
            pop.rise = 0;
            pop.vel = 0;
          }
          // Relief: the figure stays parallel to the page and floats just above it,
          // casting a soft shadow, and turns a touch toward the pointer.
          const r = Math.max(0, pop.rise);
          const over = hoverSide === pop.side && live.pointer ? live.pointer : null;
          // capped so the card's edges stay above the paper (half-height × tilt < LIFT)
          const maxTilt = Math.min(0.08, (LIFT * 0.7) / (pop.h / 2));
          const tx = over ? THREE.MathUtils.clamp((over.v - (pop.cfg.v - pop.cfg.h / 2)) * 0.25, -maxTilt, maxTilt) : 0;
          const ty = over ? THREE.MathUtils.clamp((over.u - pop.cfg.u) * 0.3, -maxTilt, maxTilt) : 0;
          const ease = 1 - Math.exp(-dt * 6);
          pop.rx += (tx - pop.rx) * ease;
          pop.ry += (ty - pop.ry) * ease;
          pop.card.position.z = r * LIFT + Math.sin(t * 1.2) * 0.003 * r;
          pop.card.scale.setScalar(1 + 0.03 * r);
          pop.card.rotation.set(pop.rx * r, pop.ry * r, 0);
          const sm = pop.shadow.material as THREE.MeshBasicMaterial;
          sm.opacity = Math.min(1, r) * 0.6;
          pop.shadow.position.set(0.016 * r, -0.02 * r, 0.0005);
          pop.root.visible = r > 0.002 || open > 0.01;
          // hidden until it lifts, so it never floats over a moving page
          pop.card.visible = r > 0.002;
        }

        // Camera: center the closed book / open spread (desktop) or the focused page (mobile)
        const targetX = isMobile
          ? focusSide === 'left'
            ? -PW / 2
            : PW / 2
          : k === 0
            ? PW / 2
            : k === L.spreads - 1
              ? -PW / 2
              : 0;
        camX += (targetX - camX) * (1 - Math.exp(-dt * 5));
        camera.position.set(camX, camY, dist);
        camera.lookAt(camX, camY, 0);

        // Live pages (~30fps)
        // skipped mid-flip: re-uploading a page texture would stutter the turn
        if (!flipping && now - lastPaint > 33) {
          lastPaint = now;
          live.t = t;
          for (let s = 0; s < sides.length; s++) {
            if (!sides[s].animated || !sideCtx[s] || Math.abs(spreadOfSide(s) - k) > 0) continue;
            const v = getVideo(s);
            if (v && v.paused && !sideVideoFailed[s]) v.play().catch(() => undefined);
            const savedPointer = live.pointer;
            if (s !== hoverSide) live.pointer = null;
            live.video = v;
            sides[s].paint(sideCtx[s]!, live);
            gutter(sideCtx[s]!, s);
            live.pointer = savedPointer;
            sideTex[s]!.needsUpdate = true;
          }
          sideVideo.forEach((v, s) => {
            if (v && !v.paused && spreadOfSide(s) !== k) v.pause();
          });
        }
        renderer.render(scene, camera);
      };
      raf = requestAnimationFrame(tick);
      setReady(true);

      cleanups.push(() => {
        canvas.removeEventListener('pointermove', onMove);
        canvas.removeEventListener('pointerdown', onDown);
        canvas.removeEventListener('pointerup', onUp);
        canvas.removeEventListener('pointerleave', onLeave);
        sideTex.forEach((t) => t?.dispose());
        sheets.forEach((sh) => {
          sh.geo.dispose();
          (sh.front.material as THREE.Material).dispose();
          (sh.back.material as THREE.Material).dispose();
        });
      });
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      navRef.current = null;
      cleanups.forEach((c) => c());
    };
  }, [L]);

  const atStart = spread === 0 && (!mobile || focus === 'right');
  const atEnd = spread === L.spreads - 1;

  return (
    <section className="relative h-[100svh] w-full overflow-hidden bg-[#070403] text-[#f4e7cd] select-none">
      {/* Warm blencong glow behind the book */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(ellipse 60% 55% at 50% 48%, rgba(222,170,80,0.22), rgba(7,4,3,0) 70%)' }}
      />
      <div ref={mountRef} className="absolute inset-0" />

      {!ready && !failed && (
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="text-lg italic font-[family-name:var(--font-playfair)] text-[#cdb894] animate-pulse">Menyiapkan lembar kisah…</p>
        </div>
      )}
      {failed && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center">
          <p className="text-lg">Majalah 3D tidak dapat dimuat di perangkat ini.</p>
          <Link href="/kreasi" className="rounded-full bg-[#dedf42] px-5 py-2.5 font-semibold text-black">
            Kembali ke Pustaka Kisah
          </Link>
        </div>
      )}

      <Link
        href="/kreasi"
        className="absolute left-4 top-[88px] sm:left-8 sm:top-[104px] z-10 inline-flex items-center gap-2 rounded-full border border-[#dedf42]/30 bg-black/40 px-4 py-2 text-sm text-[#f4e7cd] backdrop-blur hover:border-[#dedf42] hover:text-[#dedf42] transition-colors"
      >
        <ArrowLeft size={16} /> Pustaka Kisah
      </Link>

      {/* Screen-reader copy of the visible spread */}
      <p className="sr-only" aria-live="polite">
        {srText}
      </p>
      {spread === spreadOfSide(L.sumberSide) && (
        <nav aria-label="Sumber kisah" className="sr-only focus-within:not-sr-only focus-within:absolute focus-within:left-4 focus-within:top-40 focus-within:z-20 focus-within:rounded-xl focus-within:bg-black/90 focus-within:p-4">
          <ol className="space-y-2">
            {(story.references ?? []).map((r) => (
              <li key={r.href}>
                <a href={r.href} target="_blank" rel="noopener noreferrer" className="text-[#dedf42] underline">
                  {r.label}: {r.detail}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}

      {ready && (
        <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-2 px-4 pb-5 sm:pb-6">
          {/* hint only until the reader turns the first page */}
          <p
            className={`text-xs text-[#cdb894]/70 transition-opacity duration-500 ${spread === 0 ? 'opacity-100' : 'opacity-0'}`}
            aria-hidden={spread !== 0}
          >
            {mobile ? 'Ketuk atau geser halaman untuk membalik' : 'Klik halaman atau tekan ← → untuk membalik'}
          </p>
          <div className="relative flex items-center gap-1 overflow-hidden rounded-full border border-[#f4e7cd]/10 bg-[#140c06]/80 p-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.5)] backdrop-blur-md">
            <button
              type="button"
              onClick={() => go(-1)}
              disabled={atStart}
              aria-label="Halaman sebelumnya"
              className="flex size-10 shrink-0 items-center justify-center rounded-full text-[#dedf42] transition hover:bg-[#f4e7cd]/10 active:scale-95 disabled:pointer-events-none disabled:opacity-25"
            >
              <ChevronLeft size={20} />
            </button>
            <div className="min-w-[170px] px-2 text-center sm:min-w-[220px]">
              <p className="truncate text-[15px] italic leading-tight text-[#f4e7cd] font-[family-name:var(--font-playfair)]">{L.labels[spread]}</p>
              <p className="mt-0.5 text-[11px] tabular-nums tracking-wide text-[#cdb894]/60">
                {spread + 1} / {L.spreads}
              </p>
            </div>
            <button
              type="button"
              onClick={() => go(1)}
              disabled={atEnd}
              aria-label="Halaman berikutnya"
              className="flex size-10 shrink-0 items-center justify-center rounded-full text-[#dedf42] transition hover:bg-[#f4e7cd]/10 active:scale-95 disabled:pointer-events-none disabled:opacity-25"
            >
              <ChevronRight size={20} />
            </button>
            {/* reading progress */}
            <span className="pointer-events-none absolute inset-x-6 bottom-0 h-px bg-[#f4e7cd]/10" aria-hidden="true">
              <span
                className="block h-full bg-[#dedf42] transition-[width] duration-500"
                style={{ width: `${(spread / (L.spreads - 1)) * 100}%` }}
              />
            </span>
          </div>
          {cfg.extraLink && spread === L.spreads - 1 && (
            <Link
              href={cfg.extraLink.href}
              className="mt-1 rounded-full bg-[#dedf42] px-5 py-2.5 text-sm font-semibold text-black transition hover:brightness-110"
            >
              {cfg.extraLink.label} →
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
