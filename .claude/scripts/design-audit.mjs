#!/usr/bin/env node
/**
 * design-audit.mjs — SwiftDash Design Audit Script
 *
 * Performs WCAG 2.2 AA accessibility auditing for SwiftDash React Native screens.
 *
 * Usage:
 *   node .claude/scripts/design-audit.mjs --screen <screen-path> [--wcag AA]
 *   node .claude/scripts/design-audit.mjs --all [--wcag AA]
 */

import { readFileSync, readdirSync, statSync } from 'fs';
import { join, extname } from 'path';

const CONTRAST_RATIOS = { normal: 4.5, large: 3.0 };
const MIN_TOUCH_TARGET = 44;
const MAX_FILE_SIZE = 1024 * 1024;
const ROOT = process.cwd();
const THEME_DIR = join(ROOT, 'apps/mobile/theme');

const findings = [];

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) } : null;
}

function getLuminance(r, g, b) {
  const sRGB = [r, g, b].map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); });
  return 0.2126 * sRGB[0] + 0.7152 * sRGB[1] + 0.0722 * sRGB[2];
}

function getContrastRatio(color1, color2) {
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);
  if (!rgb1 || !rgb2) return null;
  const lum1 = getLuminance(rgb1.r, rgb1.g, rgb1.b);
  const lum2 = getLuminance(rgb2.r, rgb2.g, rgb2.b);
  const light = Math.max(lum1, lum2);
  const dark = Math.min(lum1, lum2);
  return (light + 0.05) / (dark + 0.05);
}

function addFinding(severity, screen, check, message, fix) {
  findings.push({ severity, screen, check, message, fix, timestamp: new Date().toISOString() });
}

function loadThemeTokens() {
  const tokens = {};
  const files = ['primitive-colors.ts', 'design-tokens.ts', 'component-tokens.ts'];
  for (const file of files) {
    const path = join(THEME_DIR, file);
    try {
      const text = readFileSync(path, 'utf-8');
      const kvRegex = /['"]([^'"]+)['"]:\s*['"](#[0-9a-fA-F]{3,6})['"]/g;
      let match;
      while ((match = kvRegex.exec(text)) !== null) {
        tokens[match[1]] = match[2];
      }
    } catch (e) { /* skip */ }
  }
  return tokens;
}

const TOKENS = loadThemeTokens();

function checkContrast(screen, foreground, background, isLarge = false) {
  const ratio = getContrastRatio(foreground, background);
  if (!ratio) return;
  const required = isLarge ? CONTRAST_RATIOS.large : CONTRAST_RATIOS.normal;
  if (ratio < required) {
    addFinding('Blocker', screen, 'color-contrast',
      `Contrast ratio ${ratio.toFixed(2)}:1 below required ${required}:1 for ${foreground} on ${background}`,
      `Adjust colors to meet WCAG 2.2 AA contrast requirements`);
  }
}

function checkRawHex(screen, filePath, text) {
  const RAW_HEX_PATTERN = /#([0-9a-fA-F]{3,6})\b/g;
  let match;
  while ((match = RAW_HEX_PATTERN.exec(text)) !== null) {
    addFinding('Blocker', screen, 'no-raw-hex',
      `Raw hex color ${match[0]} found in ${filePath}. Use design tokens instead.`,
      `Replace ${match[0]} with token reference from apps/mobile/theme/`);
  }
}

function checkRawFontWeight(screen, filePath, text) {
  const RAW_FW_PATTERN = /fontWeight:\s*['"](\d+)['"]/g;
  let match;
  while ((match = RAW_FW_PATTERN.exec(text)) !== null) {
    addFinding('Blocker', screen, 'no-raw-font-weight',
      `Raw font weight '${match[1]}' found in ${filePath}. Use component-tokens instead.`,
      `Replace fontWeight with token value from component-tokens.ts`);
  }
}

function checkRawSpacing(screen, filePath, text) {
  const RAW_SP_PATTERN = /(margin|padding|gap):\s*(\d+)px/g;
  let match;
  while ((match = RAW_SP_PATTERN.exec(text)) !== null) {
    addFinding('Medium', screen, 'no-raw-spacing',
      `Raw spacing ${match[2]}px found in ${filePath}. Use component-tokens instead.`,
      `Replace raw spacing with token value from component-tokens.ts`);
  }
}

function checkTouchTarget(screen, text) {
  const SIZE_PATTERN = /(height|width):\s*(\d+)px/g;
  let match;
  while ((match = SIZE_PATTERN.exec(text)) !== null) {
    const size = parseInt(match[2], 10);
    if (size > 0 && size < MIN_TOUCH_TARGET) {
      addFinding('High', screen, 'touch-target-size',
        `Touch target ${size}px below minimum ${MIN_TOUCH_TARGET}px`,
        `Increase touch target to at least ${MIN_TOUCH_TARGET}px`);
    }
  }
}

function auditFile(screen, filePath) {
  try {
    const stat = statSync(filePath);
    if (stat.size > MAX_FILE_SIZE) return;
    const text = readFileSync(filePath, 'utf-8');
    checkRawHex(screen, filePath, text);
    checkRawFontWeight(screen, filePath, text);
    checkRawSpacing(screen, filePath, text);
    checkTouchTarget(screen, text);

    const tokenPairs = [
      ['color-foreground', 'color-background'],
      ['color-muted-foreground', 'color-background'],
      ['color-primary', 'color-background'],
      ['color-on-primary', 'color-primary'],
      ['color-destructive', 'color-background'],
      ['color-on-destructive', 'color-destructive'],
      ['color-accent', 'color-background'],
      ['color-on-accent', 'color-accent'],
    ];
    for (const [fg, bg] of tokenPairs) {
      const fgVal = TOKENS[fg];
      const bgVal = TOKENS[bg];
      if (fgVal && bgVal) checkContrast(screen, fgVal, bgVal, false);
    }
  } catch (e) {
    findings.push({ severity: 'High', screen, check: 'file-read-error',
      message: `Could not read ${filePath}: ${e.message}`, fix: 'Ensure file exists and is readable' });
  }
}

function auditDirectory(screen, dirPath) {
  try {
    const entries = readdirSync(dirPath, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name === 'node_modules' || entry.name === '.git') continue;
      const fullPath = join(dirPath, entry.name);
      if (entry.isDirectory()) auditDirectory(screen, fullPath);
      else if (entry.isFile() && ['.tsx', '.ts', '.js', '.jsx'].includes(extname(entry.name))) {
        auditFile(screen, fullPath);
      }
    }
  } catch (e) { /* skip */ }
}

function buildParser() {
  const args = process.argv.slice(2);
  const opts = { screen: null, all: false, wcag: 'AA', viewports: ['mobile'] };
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--screen' && i + 1 < args.length) opts.screen = args[++i];
    else if (arg === '--all') opts.all = true;
    else if (arg === '--wcag' && i + 1 < args.length) opts.wcag = args[++i];
    else if (arg === '--viewports' && i + 1 < args.length) opts.viewports = args[++i].split(',');
  }
  return opts;
}

function main() {
  const opts = buildParser();
  if (opts.screen) {
    auditFile(opts.screen, join(ROOT, opts.screen));
  } else if (opts.all) {
    const dirs = [join(ROOT, 'apps/mobile/app'), join(ROOT, 'apps/mobile/components')];
    for (const dir of dirs) auditDirectory('all-screens', dir);
  } else {
    console.error('Error: --screen <path> or --all is required');
    process.exit(2);
  }

  const blockers = findings.filter((f) => f.severity === 'Blocker');
  const highs = findings.filter((f) => f.severity === 'High');
  const mediums = findings.filter((f) => f.severity === 'Medium');
  const lows = findings.filter((f) => f.severity === 'Low');

  console.log('\n=== SwiftDash Design Audit Results ===\n');
  console.log(`WCAG Level: ${opts.wcag}`);
  console.log(`Total Findings: ${findings.length}`);
  console.log(`  Blocker: ${blockers.length}`);
  console.log(`  High: ${highs.length}`);
  console.log(`  Medium: ${mediums.length}`);
  console.log(`  Low: ${lows.length}\n`);

  if (blockers.length > 0) {
    console.log('BLOCKER FINDINGS (must fix before merge):');
    blockers.forEach((f) => {
      console.log(`  - [${f.screen}] ${f.check}: ${f.message}`);
      console.log(`    Fix: ${f.fix}`);
    });
    console.log('');
  }

  if (highs.length > 0) {
    console.log('HIGH FINDINGS:');
    highs.forEach((f) => {
      console.log(`  - [${f.screen}] ${f.check}: ${f.message}`);
      console.log(`    Fix: ${f.fix}`);
    });
    console.log('');
  }

  const verdict = blockers.length === 0 && highs.length === 0 ? 'PASS' : 'FAIL';
  console.log(`\nDesign Audit Verdict: ${verdict}\n`);
  process.exit(verdict === 'PASS' ? 0 : 1);
}

main();