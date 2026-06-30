import { randomUUID } from 'node:crypto';
import { readdirSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { join, extname, basename } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const RESOURCES_DIR = join(ROOT, 'assets/resources');

function imageMeta(fileName) {
  const uuid = randomUUID();
  const texId = randomUUID().replace(/-/g, '').slice(0, 5);
  const spriteId = randomUUID().replace(/-/g, '').slice(0, 5);
  return {
    ver: '1.0.26',
    importer: 'image',
    imported: true,
    uuid,
    files: [extname(fileName), '.json'],
    subMetas: {
      [texId]: {
        importer: 'texture',
        uuid: `${uuid}@${texId}`,
        displayName: basename(fileName, extname(fileName)),
        id: texId,
        name: 'texture',
      },
      [spriteId]: {
        importer: 'sprite-frame',
        uuid: `${uuid}@${spriteId}`,
        displayName: basename(fileName, extname(fileName)),
        id: spriteId,
        name: 'spriteFrame',
      },
    },
    userData: {
      type: 'sprite-frame',
      fixAlphaTransparencyArtifacts: false,
      hasAlpha: extname(fileName) === '.png',
      redirect: `${uuid}@${spriteId}`,
    },
  };
}

function audioMeta() {
  return {
    ver: '1.0.0',
    importer: 'audio-clip',
    imported: true,
    uuid: randomUUID(),
    files: ['.mp3', '.json'],
    subMetas: {},
    userData: {
      downloadMode: 0,
    },
  };
}

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      walk(full);
      continue;
    }
    const metaPath = `${full}.meta`;
    if (existsSync(metaPath)) continue;
    const ext = extname(entry).toLowerCase();
    if (['.jpg', '.jpeg', '.png'].includes(ext)) {
      writeFileSync(metaPath, JSON.stringify(imageMeta(entry), null, 2));
      console.log('meta:', full);
    } else if (ext === '.mp3') {
      writeFileSync(metaPath, JSON.stringify(audioMeta(), null, 2));
      console.log('meta:', full);
    }
  }
}

walk(RESOURCES_DIR);
console.log('Meta generation complete.');
