'use strict';
const el=id=>document.getElementById(id);
function selectTab(){
  const sub=location.hash==='#subtitles';
  el('subs').hidden=!sub;el('pics').hidden=sub;
  el('picTab').setAttribute('aria-pressed',!sub);el('subTab').setAttribute('aria-pressed',sub);
}
el('picTab').onclick=()=>location.hash='images';
el('subTab').onclick=()=>location.hash='subtitles';
window.onhashchange=selectTab;selectTab();
function reset(id){
  const link=el(id);
  if(link.hasAttribute('href'))URL.revokeObjectURL(link.href);
  link.removeAttribute('href');link.hidden=true;
}
function save(id,blob,name){
  reset(id);let link=el(id);link.href=URL.createObjectURL(blob);link.download=name;link.hidden=false;
}
const kb=n=>(n/1000).toFixed(1)+' KB';
let imageVersion=0,src;
for(const id of ['photo','target','fmt','width'])el(id).oninput=()=>{
  imageVersion++;reset('imageSave');el('msg').textContent='';
};
el('photo').onchange=async()=>{
  let f=el('photo').files[0];src=null;
  const preview=el('preview');preview.hidden=true;el('icon').style.display='';
  if(preview.src)URL.revokeObjectURL(preview.src);
  el('imageName').textContent='Choose an image';el('stats').textContent='JPEG, PNG or WebP · Up to 25 MB';
  if(!f)return;
  if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>25000000){el('msg').textContent='Choose a JPEG, PNG or WebP up to 25 MB.';return}
  preview.src=URL.createObjectURL(f);
  try{
    await preview.decode();if(f!==el('photo').files[0])return;
    if(preview.naturalWidth*preview.naturalHeight>40000000)throw Error();
    src=preview;preview.hidden=false;el('icon').style.display='none';el('imageName').textContent='Change image';
    el('stats').textContent=preview.naturalWidth+' × '+preview.naturalHeight+' · '+kb(f.size)
  }catch{el('msg').textContent='Could not read image. Try a smaller image under 40 megapixels.'}
};
el('compress').onclick=async()=>{
  const v=imageVersion, out=el('msg'), btn=el('compress');
  if(!src){out.textContent='Choose an image first.';return}
  if(!['target','width'].every(id=>el(id).value&&el(id).reportValidity()))return;
  const limit=Number(el('target').value)*1000,jpeg=el('fmt').value==='JPEG',mime=jpeg?'image/jpeg':'image/webp';
  let w=Math.min(+el('width').value,src.naturalWidth),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  btn.disabled=true;out.textContent='Compressing…';reset('imageSave');
  try{
    while(w>=1&&v===imageVersion){
      canvas.width=w;canvas.height=Math.max(1,Math.round(w*src.naturalHeight/src.naturalWidth));
      if(jpeg){ctx.fillStyle='#fff';ctx.fillRect(0,0,w,canvas.height)}
      ctx.drawImage(src,0,0,w,canvas.height);
      let lo=.23,hi=.97,best=null;
      for(let i=0;i<9;i++){
        const q=i===0?lo:(lo+hi)/2;
        const blob=await new Promise(r=>canvas.toBlob(r,mime,q));
        if(v!==imageVersion)return;
        if(!blob||blob.type!==mime)throw Error('Format unsupported. Try JPEG.');
        if(blob.size<=limit){best=blob;lo=q}else{hi=q;if(!i)break}
      }
      if(best){
        save('imageSave',best,'pocket-cut.'+(jpeg?'jpg':'webp'));
        out.textContent=kb(best.size)+' · '+w+' × '+canvas.height+' px';return;
      }
      w=Math.floor(w*.78)
    }
    if(v===imageVersion)out.textContent='Try a larger size limit.'
  }catch(e){out.textContent=e.message}finally{btn.disabled=false}
};
function stamp(ms,fmt){
  const pad=n=>String(n).padStart(2,'0');
  return [Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60].map(pad).join(':')+(fmt==='SRT'?',':'.')+String(ms%1000).padStart(3,'0');
}
function parseTime(s){
  const m=s.match(/^(?:(\d{1,5}):)?([0-5]\d):([0-5]\d)[.,](\d{3})$/);
  if(!m)throw Error('Check timestamp '+s.slice(0,40));
  return ((Number(m[1]||0)*60+Number(m[2]))*60+Number(m[3]))*1000+Number(m[4]);
}
function convert(text,offset,fmt){
  const cues=[];let dropped=0;
  for(const block of text.replace(/\r\n?/g,'\n').trim().split(/\n[ \t]*\n+/)){
    if(!block||/^(NOTE|STYLE|REGION|WEBVTT)(?:\s|$)/.test(block)&&!block.includes('-->'))continue;
    const lines=block.split('\n'),idx=lines.findIndex(l=>l.includes('-->'));
    if(idx<0||idx>1||!lines[idx+1]||lines.slice(idx+1).some(l=>l.includes('-->')))throw Error('Check blank lines and timestamps near '+lines[0].slice(0,38));
    const parts=lines[idx].split('-->').map(s=>s.trim().split(/\s+/)[0]);
    let [a,b]=parts.map(s=>parseTime(s)+offset);
    if(parts.length!==2||b<=a)throw Error('Each end time must follow its start.');
    if(b<=0){dropped++;continue}
    const words=lines.slice(idx+1).join('\n');
    cues.push(fmt==='TXT'?words:(fmt==='SRT'?(cues.length+1)+'\n':'')+stamp(Math.max(0,a),fmt)+' --> '+stamp(b,fmt)+'\n'+words);
  }
  if(!cues.length)throw Error('No captions remain. Check the input and shift.');
  return {data:(fmt==='VTT'?'WEBVTT\n\n':'')+cues.join('\n\n')+'\n',count:cues.length,dropped};
}
function clearSubs(){reset('subSave');el('message').textContent=''}
for(const id of ['file','text','shift','type'])el(id).oninput=clearSubs;
el('sample').onclick=()=>{clearSubs();el('text').value='1\n00:00:01,500 --> 00:00:03,000\nKaise ho?\n\n2\n00:00:03,200 --> 00:00:05,000\nचलो शुरू करें!'};
el('file').onchange=async()=>{const f=el('file').files[0];if(!f)return;if(f.size>5000000){el('message').textContent='Please use a file below 5 MB.';return}el('text').value=await f.text();clearSubs()};
el('convert').onclick=()=>{
  clearSubs();const fmt=el('type').value;
  try{
    const offset=Math.round(Number(el('shift').value)*1000);
    if(!Number.isSafeInteger(offset)||Math.abs(offset)>86400000)throw Error('Use a shift of up to 24 hours.');
    const result=convert(el('text').value,offset,fmt);
    save('subSave',new Blob([result.data],{type:'text/plain;charset=utf-8'}),'captions.'+fmt.toLowerCase());
    el('message').textContent=result.count+' cues ready · '+result.dropped+' removed'
  }catch(e){el('message').textContent=e.message}
};
