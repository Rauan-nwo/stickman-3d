import { chromium } from '../../../engine/node_modules/playwright-core/index.mjs';
import { pathToFileURL } from 'node:url';
const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage();
await p.emulateMedia({ colorScheme: 'light', media: 'print' });
await p.goto(pathToFileURL(process.argv[2]).href);
await p.addStyleTag({ content: '.shot,.ep,tr,.verdict,.slate div{break-inside:avoid} h2{break-after:avoid} th{position:static} body{-webkit-print-color-adjust:exact;print-color-adjust:exact}' });
await p.pdf({ path: process.argv[3], format: 'A4', printBackground: true, margin: { top: '12mm', bottom: '12mm', left: '10mm', right: '10mm' } });
await b.close();
