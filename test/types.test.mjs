// Type-checks flags.d.ts the way a TypeScript user would consume the package:
// installed under node_modules and imported by name, in the three common setups.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { allFlags, path } from '../scripts/lib.mjs';

const tsc = createRequire(import.meta.url).resolve('typescript/bin/tsc');

// The same checks for every setup. A line marked @ts-expect-error must fail to compile,
// so a type that accepts anything makes the test fail too.
const usage = (importLine) => `${importLine}
import type { FlagCode, CountryCode, ExtraCode, Flag, FlagAliasClass } from '@yammadev/flag-icons';

const co: FlagCode = 'CO';
const eng: CountryCode = 'GB-ENG';
const eu: ExtraCode = 'EU';
const alias: FlagAliasClass = 'fi-gb-eng';
// @ts-expect-error: not a flag code
const wrong: FlagCode = 'COL';
// @ts-expect-error: codes are uppercase
const lower: FlagCode = 'co';
// @ts-expect-error: EU is an extra, not a country
const notCountry: CountryCode = 'EU';

const first: Flag<CountryCode> = flags.countries[0];
const codes: FlagCode[] = [...flags.extras, ...flags.countries].map((f) => f.code);
const name: string = flags.countries[0].name;
// @ts-expect-error: the data is read-only
flags.countries[0].code = 'MX';

export { co, eng, eu, alias, wrong, lower, notCountry, first, codes, name };
`;

const setups = {
  commonjs: {
    compilerOptions: { module: 'node16', moduleResolution: 'node16', esModuleInterop: true },
    file: 'usage.cts',
    importLine: "import flags = require('@yammadev/flag-icons');",
  },
  esm: {
    compilerOptions: { module: 'nodenext', moduleResolution: 'nodenext' },
    file: 'usage.mts',
    importLine: "import flags from '@yammadev/flag-icons' with { type: 'json' };",
  },
  bundler: {
    compilerOptions: { module: 'esnext', moduleResolution: 'bundler', esModuleInterop: true },
    file: 'usage.ts',
    importLine: "import flags from '@yammadev/flag-icons';",
  },
};

for (const [label, setup] of Object.entries(setups)) {
  test(`TypeScript types work with ${label} resolution`, () => {
    const dir = mkdtempSync(join(tmpdir(), 'flag-icons-types-'));
    try {
      mkdirSync(join(dir, 'node_modules/@yammadev'), { recursive: true });
      symlinkSync(path(), join(dir, 'node_modules/@yammadev/flag-icons'), 'junction');
      writeFileSync(join(dir, setup.file), usage(setup.importLine));
      writeFileSync(
        join(dir, 'tsconfig.json'),
        JSON.stringify({
          compilerOptions: { strict: true, noEmit: true, target: 'es2022', skipLibCheck: false, ...setup.compilerOptions },
          files: [setup.file],
        }),
      );
      try {
        execFileSync(process.execPath, [tsc, '-p', dir], { encoding: 'utf8' });
      } catch (error) {
        assert.fail(`tsc reported errors:\n${error.stdout}`);
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
}

test('flags.d.ts lists every code in flags.json (run `npm run generate`)', () => {
  const dts = readFileSync(path('flags.d.ts'), 'utf8');
  for (const { code } of allFlags) assert.ok(dts.includes(`| '${code}'`), code);
});
