const MODELS={
  claude:'claude-sonnet-5-5',
  openai:'gpt-6.3-astra',
  gemini:'gemini-3.1-flash-image'
};
const NAMES={
  claude:'برمودا کد · موتور Claude',
  openai:'برمودا های · دستیار عمومی',
  gemini:'برمودا پیکچر · تصویرساز'
};
function route(t,mode,keys){
  if(mode==='bermooda-picture') return 'gemini';
  if(mode==='bermooda-code') return 'claude';
  if(mode==='bermooda-hi') return 'openai';
  if(mode!=='auto') return mode;
  if(/(عکس|تصویر|نقاشی|لوگو|پوستر|image|picture|logo|poster).*(بساز|بکش|تولید|طراحی|درست|create|draw|generate)|(بساز|بکش|طراحی کن|create|draw|generate).*(عکس|تصویر|نقاشی|لوگو|پوستر|image|picture|logo|poster)/i.test(t))return 'gemini';
  if(/کد(?!ام)|برنامه.?نویس|باگ|تابع|اسکریپت|\b(code|bug|python|javascript|html|css|sql|function)\b/i.test(t))return 'claude';
  return 'openai';
}
function imageUrl(prompt){
  // Free classic endpoint; public, rate-limited, 768px and may include provider branding.
  return 'https://image.pollinations.ai/prompt/'+encodeURIComponent(prompt)+'?width=768&height=768';
}
function request(p,history,key,model){
  const msgs=history.filter(m=>!m.error).map(m=>({role:m.role,content:m.text||'[image]'}));
  const post=(url,headers,body)=>({url,options:{method:'POST',headers:{'content-type':'application/json',...headers},body:JSON.stringify(body)}});
  if(p==='claude')return post('https://api.anthropic.com/v1/messages',{'x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},{model,max_tokens:8192,messages:msgs});
  if(p==='openai')return post('https://api.openai.com/v1/chat/completions',{authorization:'Bearer '+key},{model,messages:msgs});
  return post(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,{'x-goog-api-key':key},{contents:[{role:'user',parts:[{text:msgs.at(-1).content}]}]});
}
function parse(p,d){
  let text='',image='';
  if(p==='claude')text=(d.content||[]).filter(x=>x.type==='text').map(x=>x.text).join('');
  else if(p==='openai')text=d.choices?.[0]?.message?.content||'';
  else for(const x of d.candidates?.[0]?.content?.parts||[]){
    if(x.thought)continue;
    if(x.inlineData)image=`data:${x.inlineData.mimeType};base64,${x.inlineData.data}`;else text+=x.text||'';
  }
  if(!text&&!image)throw new Error('پاسخ خالی بود. درخواست را تغییر دهید و دوباره بفرستید.');
  return {text,image};
}
const blocks=s=>s.split('```').map((v,i)=>i%2?{code:true,text:v.replace(/^[^\n]*\n/,'')}:{code:false,text:v}).filter(b=>b.text.trim());
if(typeof module!=='undefined')module.exports={MODELS,NAMES,route,request,parse,blocks,imageUrl};
