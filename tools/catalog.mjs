import { existsSync, globSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { parse, compileScript } from 'vue/compiler-sfc';
import ts from 'typescript';

// Values selected by gameplay enums rather than string literals at the call site.
const keys = new Set([
  'higher',
  'similar',
  'lower',
  'locked',
  'accessible',
  'unlocked',
  'rarity',
  'price',
  'name',
  'buy',
  'sell',
  'Quantity',
  'Independent',
  'Rival A',
  'Rival B',
  'Your organization',
]);
const territoryData = 'src/pages/territory-lab/brooklyn.json';
if (existsSync(territoryData)) {
  const brooklyn = JSON.parse(readFileSync(territoryData, 'utf8'));
  for (const territory of brooklyn.territories) {
    keys.add(territory.name);
    keys.add(territory.kind);
  }
}
const tables = new Set(['warnings', 'messages', 'labels', 'outcomes']);
const fields = new Set(['name', 'description', 'tier', 'title', 'story', 'headline']);

function collect(value) {
  if (!value) return;
  if (ts.isStringLiteralLike(value)) keys.add(value.text);
  else if (ts.isArrayLiteralExpression(value)) value.elements.forEach(collect);
  else if (ts.isConditionalExpression(value)) {
    collect(value.whenTrue);
    collect(value.whenFalse);
  } else if (ts.isParenthesizedExpression(value)) collect(value.expression);
}

function scan(file) {
  let source = readFileSync(file, 'utf8');
  if (file.endsWith('.vue')) {
    const { descriptor } = parse(source, { filename: file });
    if (!descriptor.scriptSetup) return;
    source = compileScript(descriptor, { id: file, inlineTemplate: true }).content;
  }
  const data = file.replaceAll('\\', '/').startsWith('src/data/');
  const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  function visit(node) {
    if (ts.isCallExpression(node)) {
      const fn = node.expression.getText(ast).replace(/^_unref\((\w+)\)$/, '$1');
      if (fn === 't' || fn === 'rich') collect(node.arguments[0]);
      if (fn === 'plural') {
        collect(node.arguments[1]);
        collect(node.arguments[2]);
      }
    }
    if (ts.isPropertyAssignment(node)) {
      const owner = node.parent.parent;
      if (
        ['profit', 'loss'].includes(node.name.getText(ast)) ||
        (data && fields.has(node.name.getText(ast))) ||
        (ts.isVariableDeclaration(owner) && tables.has(owner.name.getText(ast)))
      )
        collect(node.initializer);
    }
    ts.forEachChild(node, visit);
  }
  visit(ast);
}
for (const file of globSync(['src/**/*.vue', 'src/presentation/*.ts', 'src/data/*.ts'])) scan(file);
mkdirSync('locales', { recursive: true });
const entries = [...keys].sort().map((key) => [key, key]);
writeFileSync('locales/en-US.json', JSON.stringify(Object.fromEntries(entries), null, 2) + '\n');
console.log(entries.length, 'English messages');
