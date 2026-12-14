import test from 'node:test'
import assert from 'node:assert/strict'
import {blank,summarize,moments} from '../src/utils/yearRecap.js'
const events=[{id:'a',title:'A',date:'2026-07-01'},{id:'b',title:'B',date:'2027-01-01'}]
const attendance={a:{attendedAt:'2027-02-01',memory:'keep'}}
test('backfilled check-in follows event year and has no inferred mode',()=>{assert.deepEqual(summarize(events,attendance,2026).counts,[0,0,1]);assert.deepEqual(summarize(events,attendance,2027).counts,[0,0,0])})
test('switching participation mode never doubles counts or edits old memories',()=>{const p=blank(); for(const [mode,expected] of [['online',[0,1,0]],['onsite',[1,0,0]],['',[0,0,0]]]){p.modes.a=mode;assert.deepEqual(summarize(events,attendance,2026,p).counts,expected)}assert.equal(attendance.a.memory,'keep')})
test('zero-event card supports a favorite and ignores a removed favorite',()=>{const p=blank();p.picks=[moments[0]];p.star=moments[0];assert.equal(summarize(events,{},2026,p).star,moments[0]);p.picks=[];assert.equal(summarize(events,{},2026,p).star,'')})
