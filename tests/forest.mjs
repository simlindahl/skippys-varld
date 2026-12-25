import {design} from '../src/wwwroot/scene.js';
import {writeFileSync, mkdirSync} from 'node:fs';
import {join} from 'node:path';

const out = process.argv[2] ?? 'tests/bin/forest';
mkdirSync(out, {recursive:true});
writeFileSync(join(out,'plans.json'), JSON.stringify([0,1,2,3].map(n => design(n))));
