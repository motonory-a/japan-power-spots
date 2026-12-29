import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { p } from "./_root.mjs";
const data = file => JSON.parse(readFileSync(p("src/data/"+file+".json"),"utf8"));
const { facilities } = data("facilities");
const english = data("visitEnglish");
const numbers = text => [...text.replace(/(\d),(?=\d{3})/g,"$1").matchAll(/\d+/g)].map(x=>+x[0]).filter(n=>n>=50);
for (const {visit,id} of facilities) {
  for (const key of ["hours","closed","adult"]) {
    const jp = visit[key], en = english[key][jp];
    assert.ok(en?.trim(),id+" missing "+key);
    assert.doesNotMatch(en.replace(/碧の湯|茜の湯|天晴/g,""),/[ぁ-龥]/u,id);
    if (key==="adult") assert.deepEqual(numbers(en),numbers(jp),id+" price");
    if (key==="hours") {
      for(const time of jp.match(/\d+:\d+/g)||[]) assert.ok(en.includes(time),id+" "+time);
    }
  }
  console.log("OK  "+id+" English visit details");
}
for(const field of Object.keys(english)) {
  assert.deepEqual(new Set(Object.keys(english[field])),new Set(facilities.map(f=>f.visit[field])));
}
