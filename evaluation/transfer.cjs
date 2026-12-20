const r=require("../guide/rules"),fs=require("fs"),assert=require("node:assert/strict");
global.DAIMS_EXPECTED_ITEMS=require("../guide/items.json");
global.validateProfile=r.validateProfile;
const read=require("../guide/import.js");
(async()=>{
 const x=await read(fs.readFileSync(process.argv[2])), expected=JSON.parse(fs.readFileSync(0,'utf8'));
 assert.deepEqual(x.profile,expected.profile);
 assert.equal(x.code,expected.code);
 const plans=process.argv[3]==="flu"?[{...r.examples.beds[1],season:"no",future:"none",horizon:"one"}]:["new","repeat"].map(unitSplit=>({...r.examples.clinic[1],target:"class",rare:"no",unitSplit}));
 const results=plans.map(s=>{
 const p=r.report(s,x.code,x.profile);
 if(p.hold)assert(!p.tools.length);
 return {hold:p.hold,title:p.title};
 });
 console.log(JSON.stringify({routes:r.profileRoutes(x.profile),results}));
})();
