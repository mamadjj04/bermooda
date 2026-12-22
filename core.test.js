const test=require('node:test'),a=require('node:assert'),C=require('./www/core.js');
const k={claude:'a',openai:'b',gemini:'c'};
test('Bermooda model routing',()=>{
 a.equal(C.route('یک کد پایتون بنویس','bermooda-code',k),'claude');
 a.equal(C.route('عکس یک نهنگ بساز','bermooda-picture',k),'gemini');
 a.equal(C.route('سلام','bermooda-hi',k),'openai');
 a.equal(C.route('fix this bug','auto',k),'claude');
 a.equal(C.route('draw a logo','auto',k),'gemini');
 a.equal(C.route('کدام شهر بزرگ‌تر است؟','auto',k),'openai');
});
test('requests use configured providers',()=>{
 for(const p of ['claude','openai','gemini']){
  const r=C.request(p,[{role:'assistant',text:'bad',error:true},{role:'user',text:'hi'}],'K',C.MODELS[p]);
  a.ok(r.url.startsWith('https://'));a.ok(!r.options.body.includes('bad'));
 }
});
test('image URL is generated without a key',()=>{
 const u=C.imageUrl('a blue bird');
 a.match(u,/^https:\/\/image\.pollinations\.ai\/prompt\//);
 a.ok(u.includes('width=768'));
});
test('parsing',()=>{
 a.equal(C.parse('claude',{content:[{type:'text',text:'x'}]}).text,'x');
 a.equal(C.parse('openai',{choices:[{message:{content:'y'}}]}).text,'y');
 a.match(C.parse('gemini',{candidates:[{content:{parts:[{inlineData:{mimeType:'image/png',data:'AA'}}]}}]}).image,/^data:image\/png/);
 a.throws(()=>C.parse('openai',{}));
});
test('code blocks',()=>a.deepEqual(C.blocks('a```js\n1\n```').map(b=>b.code),[false,true]));
