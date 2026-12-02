// 微信小程序静态检查，不需要安装依赖。
// 用法：node check-miniapp.mjs [小程序根目录] [仓库根目录]（两个参数默认都是当前目录）
// 能查出 Node 测试发现不了的问题，比如目录导入（#2085：'./store' 在小程序里找不到 store/index）。
// 它不会编译或运行小程序，通过了也不能说明小程序能打开，仍要在微信开发者工具里检查。
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const root = resolve(process.argv[2] || '.');
const repo = resolve(process.argv[3] || '.');
const SKIP = new Set(['node_modules', 'miniprogram_npm', 'dist', 'tests', 'scripts', 'preview', '.git', '.test-build']);
const errors = [];
const isFile = (path) => existsSync(path) && statSync(path).isFile();
const read = (path) => readFileSync(path, 'utf8');
const show = (path) => relative(repo, path).replaceAll('\\', '/');
const resolveFrom = (file, target) => (target.startsWith('/') ? join(root, target) : resolve(dirname(file), target));

function readJson(path) {
  try {
    return JSON.parse(read(path));
  } catch (error) {
    errors.push(`${show(path)} 不存在或不是有效的 JSON：${error.message}`);
    return {};
  }
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) return SKIP.has(entry.name) ? [] : walk(join(dir, entry.name));
    return [join(dir, entry.name)];
  });
}

const app = readJson(join(root, 'app.json'));
const packages = app.subpackages || app.subPackages || [];
const pages = [
  ...(app.pages || []),
  ...packages.flatMap((pkg) => (pkg.pages || []).map((page) => `${pkg.root.replace(/\/$/, '')}/${page}`)),
];
if (!pages.length) errors.push('app.json 里没有页面');
for (const page of pages) {
  if (!isFile(join(root, `${page}.wxml`))) errors.push(`页面缺少 ${page}.wxml`);
  if (!['.ts', '.js'].some((ext) => isFile(join(root, page + ext)))) errors.push(`页面缺少 ${page}.ts 或 .js`);
}

// npm 组件：已经构建过就查 miniprogram_npm，否则查包里的小程序产物
function npmComponentExists(target) {
  if (isFile(join(root, 'miniprogram_npm', `${target}.json`))) return true;
  const parts = target.split('/');
  const name = parts.splice(0, target.startsWith('@') ? 2 : 1).join('/');
  const pkgDir = join(repo, 'node_modules', name);
  if (!isFile(join(pkgDir, 'package.json'))) return false;
  const dist = readJson(join(pkgDir, 'package.json')).miniprogram || 'miniprogram_dist';
  return isFile(join(pkgDir, dist, `${parts.join('/')}.json`));
}

const files = walk(root);
let imports = 0;
for (const file of files) {
  if (/\.(ts|js)$/.test(file) && !file.endsWith('.d.ts')) {
    const code = read(file).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    // import type 编译后会被去掉，不用检查
    const runtime = code.replace(/\b(?:import|export)\s+type\s[^;]*?from\s*['"][^'"]+['"]/g, '');
    for (const match of runtime.matchAll(/(?:\bfrom\s*|\bimport\s*|\brequire\(\s*)['"]([./][^'"]*)['"]/g)) {
      imports += 1;
      const target = resolveFrom(file, match[1]);
      if (['', '.ts', '.js'].some((ext) => isFile(target + ext))) continue;
      const isDir = ['.ts', '.js'].some((ext) => isFile(join(target, `index${ext}`)));
      errors.push(isDir
        ? `${show(file)} 导入了目录 '${match[1]}'，小程序不会自动找 index，请写成 '${match[1].replace(/\/$/, '')}/index'`
        : `${show(file)} 导入的 '${match[1]}' 不存在`);
    }
  }

  if (file.endsWith('.wxml')) {
    const wxml = read(file).replace(/<!--[\s\S]*?-->/g, '');
    const script = ['.ts', '.js'].map((ext) => file.replace(/\.wxml$/, ext)).find(isFile);
    const code = script ? read(script) : '';
    // 用了 behaviors 时，处理函数可能写在别的文件里，所以不检查
    if (script && !/\bbehaviors\s*:/.test(code)) {
      for (const [, name] of wxml.matchAll(/\b(?:capture-)?(?:bind|catch|mut-bind):?[\w-]+\s*=\s*["'](\w+)["']/g)) {
        if (!new RegExp(`\\b${name}\\s*[(:<]`).test(code)) errors.push(`${show(file)} 用到的 ${name} 没有定义`);
      }
    }
    for (const [, image] of wxml.matchAll(/<image\b[^>]*?\bsrc\s*=\s*["']([./][^"'{}]+)["']/g)) {
      if (!isFile(resolveFrom(file, image))) errors.push(`${show(file)} 的图片不存在：${image}`);
    }
  }

  const isAppJson = file === join(root, 'app.json');
  if (file.endsWith('.json') && (isAppJson || isFile(file.replace(/\.json$/, '.wxml')))) {
    const json = isAppJson ? app : readJson(file);
    for (const [tag, target] of Object.entries(json.usingComponents || {})) {
      if (/^(plugin|ext):\/\//.test(target)) continue;
      const local = resolveFrom(file, target);
      const found = [local, join(local, 'index')].some((path) => isFile(`${path}.json`));
      const npm = !/^[./]/.test(target) && npmComponentExists(target);
      if (!found && !npm) errors.push(`${show(file)} 的组件 ${tag} 不存在：${target}（npm 组件请先运行 npm ci）`);
    }
  }
}

const config = join(repo, 'project.config.json');
if (!isFile(config)) errors.push('仓库根目录缺少 project.config.json');
else if (readJson(config).appid !== 'touristappid') errors.push('project.config.json 的 appid 必须是 touristappid');

if (errors.length) {
  console.error(`小程序静态检查没有通过，共 ${errors.length} 个问题：\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`小程序静态检查通过：${pages.length} 个页面，${imports} 处导入。还没有在微信开发者工具里运行。`);
