const el=id=>document.getElementById(id);
const number=v=>v===null?'Bilinmiyor':new Intl.NumberFormat('tr-TR').format(v);
async function refresh(){
 const provider=el('provider').value;
 try {
  const response=await fetch('/api/usage?provider='+encodeURIComponent(provider));if(!response.ok)throw new Error();const data=await response.json();
  el('notice').textContent=data.events?`${data.events} içe aktarılmış kayıt. Sağlayıcıdan otomatik doğrulanmadı.`:'Henüz kullanım kaydı yok.';
  for(const [id,key] of [['input','input'],['output','output'],['cache','cacheRead']]) {el(id).textContent=number(data[key].value);el(id+'Coverage').textContent=`${data[key].known} / ${data[key].total} kayıt biliniyor`;}
  const percent=data.cacheReadRatio===null?null:Math.round(data.cacheReadRatio*1000)/10;
  el('ratio').textContent=percent===null?'Bilinmiyor':`%${percent}`;
  el('ratioCoverage').textContent=`${data.cacheRatioCoverage.eligible} / ${data.cacheRatioCoverage.total} uygun kayıt`;
  el('fill').style.width=`${percent??0}%`;el('bar').setAttribute('aria-label',percent===null?'Cache oranı bilinmiyor':`Cache okuma oranı yüzde ${percent}`);
 }catch{el('notice').textContent='Veriler alınamadı.';}
}
el('provider').addEventListener('change',refresh);refresh();
