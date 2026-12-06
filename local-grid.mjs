import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';

const [file,site]=process.argv.slice(2);
const view=JSON.parse(readFileSync(file));
assert.equal(view.station,site);
const piece=view.source;
assert.equal(basename(piece),piece);
const data=readFileSync(join(dirname(file),piece));
assert.equal(createHash('sha256').update(data).digest('hex'),view.sha256);
const bound=view.boundary;
assert.ok(bound[0]<bound[1]&&['east','west'].includes(view.orientation));
assert.ok(view.rack_time[0]<view.rack_time[1]);
console.log(JSON.stringify({bed:view.bed,side:view.orientation,scope:bound,rack_time:view.rack_time,
                            plot:piece,storage:view.holder}));
