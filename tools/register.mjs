import { readFileSync, existsSync } from 'node:fs';
import { registerHooks } from 'node:module';
import ts from 'typescript';

const sourceRoot = new URL('../src/', import.meta.url);
const aliases = new Set(['data', 'domain', 'types', 'utils']);

registerHooks({
  resolve(specifier, context, nextResolve) {
    const [alias] = specifier.split('/');
    let url;
    if (alias === 'src') url = new URL(specifier.slice(4), sourceRoot);
    else if (aliases.has(alias)) url = new URL(specifier, sourceRoot);
    else if (specifier.startsWith('.') && context.parentURL?.startsWith(sourceRoot.href)) {
      url = new URL(specifier, context.parentURL);
    }
    if (url) {
      for (const suffix of ['.ts', '/index.ts']) {
        const candidate = new URL(url.href + suffix);
        if (existsSync(candidate)) return { url: candidate.href, shortCircuit: true };
      }
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (!url.startsWith(sourceRoot.href) || !url.endsWith('.ts')) return nextLoad(url, context);
    const source = readFileSync(new URL(url), 'utf8');
    const { outputText } = ts.transpileModule(source, {
      compilerOptions: { target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext },
    });
    return { format: 'module', source: outputText, shortCircuit: true };
  },
});
