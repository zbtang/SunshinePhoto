import { randomUUID } from 'node:crypto';
import { readdirSync, statSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { join, extname, basename, relative } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const ASSETS_DIR = join(ROOT, 'assets');
const RESOURCES_DIR = join(ASSETS_DIR, 'resources');
const SCRIPTS_DIR = join(ASSETS_DIR, 'scripts');

/** 固定 UUID，保证场景能引用到 GameBootstrap 脚本 */
const GAME_BOOTSTRAP_UUID = 'f6478931-7a12-4b8e-9c0d-1a2b3c4d5e6f';
const MAIN_SCENE_UUID = 'a3b8c1d2-5e6f-4789-a012-3456789abcde';

const BASE64_KEYS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function compressHex(hexString, reservedHeadLength = 5) {
  const length = hexString.length;
  const head = hexString.slice(0, reservedHeadLength);
  const tail = hexString.slice(length - 3);
  const remain = hexString.slice(reservedHeadLength, length - 3);
  let i = 0;
  let j = 0;
  const reserve = [];
  while (i < remain.length) {
    const hexVal1 = parseInt(remain[i], 16);
    i++;
    const hexVal2 = parseInt(remain[i] || '0', 16);
    i++;
    const hexVal3 = parseInt(remain[i] || '0', 16);
    i++;
    reserve[j++] = BASE64_KEYS[(hexVal1 << 2) | (hexVal2 >> 2)];
    reserve[j++] = BASE64_KEYS[((hexVal2 & 3) << 4) | hexVal3];
  }
  return head + reserve.join('') + tail;
}

function compressUuid(uuid) {
  return compressHex(uuid.replace(/-/g, ''), 5);
}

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
    userData: { downloadMode: 0 },
  };
}

function scriptMeta(uuid) {
  return {
    ver: '4.0.24',
    importer: 'typescript',
    imported: true,
    uuid,
    files: [],
    subMetas: {},
    userData: {},
  };
}

function sceneMeta(uuid) {
  return {
    ver: '1.1.0',
    importer: 'scene',
    imported: true,
    uuid,
    files: ['.json'],
    subMetas: {},
    userData: {},
  };
}

function folderMeta() {
  return {
    ver: '1.2.0',
    importer: 'directory',
    imported: true,
    uuid: randomUUID(),
    files: [],
    subMetas: {},
    userData: {},
  };
}

function walkResources(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      walkResources(full);
      continue;
    }
    const metaPath = `${full}.meta`;
    if (existsSync(metaPath)) continue;
    const ext = extname(entry).toLowerCase();
    if (['.jpg', '.jpeg', '.png'].includes(ext)) {
      writeFileSync(metaPath, JSON.stringify(imageMeta(entry), null, 2));
      console.log('meta:', relative(ROOT, full));
    } else if (ext === '.mp3') {
      writeFileSync(metaPath, JSON.stringify(audioMeta(), null, 2));
      console.log('meta:', relative(ROOT, full));
    }
  }
}

function walkScripts(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      ensureFolderMeta(full);
      walkScripts(full);
      continue;
    }
    if (extname(entry) !== '.ts' || entry.endsWith('.d.ts')) continue;
    const metaPath = `${full}.meta`;
    const rel = relative(SCRIPTS_DIR, full).replace(/\\/g, '/');
    const uuid = rel === 'bootstrap/GameBootstrap.ts' ? GAME_BOOTSTRAP_UUID : randomUUID();
    writeFileSync(metaPath, JSON.stringify(scriptMeta(uuid), null, 2));
    console.log('meta:', relative(ROOT, full));
  }
}

function ensureFolderMeta(dir) {
  const metaPath = `${dir}.meta`;
  if (!existsSync(metaPath)) {
    writeFileSync(metaPath, JSON.stringify(folderMeta(), null, 2));
  }
}

function patchMainScene() {
  const scenePath = join(ASSETS_DIR, 'scenes/Main.scene');
  const content = readFileSync(scenePath, 'utf8');
  const compressed = compressUuid(GAME_BOOTSTRAP_UUID);
  const patched = content.replace('"__type__": "GameBootstrap"', `"__type__": "${compressed}"`);
  writeFileSync(scenePath, patched);
  console.log('patched Main.scene GameBootstrap ->', compressed);

  const sceneMetaPath = `${scenePath}.meta`;
  writeFileSync(sceneMetaPath, JSON.stringify(sceneMeta(MAIN_SCENE_UUID), null, 2));
  console.log('meta: Main.scene');
}

ensureFolderMeta(ASSETS_DIR);
ensureFolderMeta(join(ASSETS_DIR, 'scenes'));
ensureFolderMeta(join(ASSETS_DIR, 'resources'));
ensureFolderMeta(RESOURCES_DIR);
ensureFolderMeta(join(RESOURCES_DIR, 'textures'));
ensureFolderMeta(join(RESOURCES_DIR, 'audio'));
ensureFolderMeta(SCRIPTS_DIR);

walkResources(RESOURCES_DIR);
walkScripts(SCRIPTS_DIR);
patchMainScene();

console.log('Meta generation complete.');
