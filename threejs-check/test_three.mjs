import * as THREE from 'three';
import puppeteer from 'puppeteer';

console.log('THREE OK | version:', THREE.REVISION);

const browser = await puppeteer.launch({ headless: true });
const page = await browser.newPage();
await page.setContent('<html><body>puppeteer ok</body></html>');
console.log('PUPPETEER OK | page text:', await page.evaluate(() => document.body.innerText));
await browser.close();