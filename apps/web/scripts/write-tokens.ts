import { writeFileSync } from 'node:fs';
import { generateTokensCss } from '../src/design/palette';

const target = new URL('../src/design/tokens.css', import.meta.url);
writeFileSync(target, generateTokensCss());
console.log(`wrote ${target.pathname}`);
