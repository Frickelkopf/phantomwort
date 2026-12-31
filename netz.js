/* Live-Abgleich zwischen iPad und Handys: kleiner MQTT-Client (3.1.1, QoS 0) über WebSocket.
   Kanalname und Schlüssel entstehen aus dem Code. Die öffentlichen Dienste sehen nur verschlüsselte Daten.
   Fällt das Netz aus, geht das Spiel weiter: Die Handys rechnen die Karte selbst aus dem Code aus. */
class Mq{constructor(url,o){this.url=url;this.o=o;this.up=false;this.wait=1000;this.dead=false;this.rx=0;this.open()}
  open(){if(this.dead)return;let w;try{w=this.w=new WebSocket(this.url,'mqtt')}catch{return this.again()}
    w.binaryType='arraybuffer';this.buf=new Uint8Array(0);
    const E=this.E=s=>{const b=new TextEncoder().encode(s);return[b.length>>8,b.length&255,...b]};
    const to=setTimeout(()=>{if(this.w===w&&!this.up)this.renew(true)},12000);
    w.onopen=()=>this.raw(16,[...E('MQTT'),4,2,0,40,...E('pw'+Math.random().toString(36).slice(2,14))]);
    w.onmessage=e=>{if(this.w!==w)return;this.rx=Date.now();
      const n=new Uint8Array(e.data),b=new Uint8Array(this.buf.length+n.length);b.set(this.buf);b.set(n,this.buf.length);this.buf=b;
      let p;while(p=this.packet()){const[h,d]=p;
        if(h>>4===2&&d[1]===0){clearTimeout(to);this.wait=1000;this.raw(130,[0,1,...E(this.o.sub),0]);
          clearInterval(this.pi);this.pi=setInterval(()=>Date.now()-this.rx>50000?this.renew():this.raw(192,[]),20000)}
        else if(h>>4===9){this.up=true;this.o.state()}
        else if(h>>4===3){const l=d[0]<<8|d[1];this.o.msg(d.slice(2+l+((h&6)?2:0)))}}};
    w.onclose=()=>{clearTimeout(to);if(this.w!==w)return;clearInterval(this.pi);const was=this.up;this.up=false;if(was)this.o.state();this.again()};
    w.onerror=()=>w.close()}
  again(){if(this.dead)return;clearTimeout(this.rt);this.rt=setTimeout(()=>this.open(),this.wait);this.wait=Math.min(this.wait*1.8,9000)}
  packet(){const b=this.buf;let i=1,l=0,m=1,x;do{if(i>=b.length)return null;x=b[i++];l+=(x&127)*m;m*=128}while(x&128);
    if(b.length<i+l)return null;const r=[b[0],b.slice(i,i+l)];this.buf=b.slice(i+l);return r}
  raw(h,d){if(this.w?.readyState!==1)return;const L=[];let l=d.length;do{const x=l%128;l=Math.floor(l/128);L.push(l?x|128:x)}while(l);
    const a=new Uint8Array(1+L.length+d.length);a[0]=h;a.set(L,1);a.set(d,1+L.length);this.w.send(a)}
  pub(t,d){if(this.up)this.raw(48,[...this.E(t),...d])}
  renew(slow){const w=this.w,was=this.up;this.w=null;this.up=false;clearInterval(this.pi);clearTimeout(this.rt);try{w?.close()}catch{}if(was)this.o.state();slow?this.again():this.open()}
  kick(){if(this.dead)return;if(this.up){if(Date.now()-this.rx>22000)this.renew();else this.raw(192,[])}else if(!this.w||this.w.readyState>1){this.wait=1000;clearTimeout(this.rt);this.open()}}
  end(){this.dead=true;this.up=false;clearTimeout(this.rt);clearInterval(this.pi);this.raw(224,[]);this.w?.close()}}
const BROKER=self.TESTBROKER||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const Raum={c:[],up:false,
  async start(code,host,msg,state){this.stop();if(!self.crypto?.subtle)return;const T=this.tok={},enc=s=>new TextEncoder().encode(s);
    const H=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',enc('phantomwort/'+s+'/'+code)));
    const id=[...await H('kanal')].slice(0,12).map(x=>x.toString(16).padStart(2,'0')).join('');
    const key=await crypto.subtle.importKey('raw',await H('schluessel'),'AES-GCM',false,['encrypt','decrypt']);if(this.tok!==T)return;
    const a='phantomwort/'+id+'/',me=this.me=host?'h':'p',ot=host?'p':'h';this.key=key;this.out=a+me;
    const got=async d=>{if(d.length<29||this.tok!==T)return;try{const t=await crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(0,12),additionalData:enc(ot)},key,d.slice(12));if(this.tok===T)msg(JSON.parse(new TextDecoder().decode(t)))}catch{}};
    const st=()=>{if(this.tok!==T)return;this.up=this.c.some(c=>c.up);state(this.up)};
    this.c=BROKER.map(u=>new Mq(u,{sub:a+ot,msg:got,state:st}))},
  async send(o){if(!this.key)return;const c=this.c,t=this.out,key=this.key,iv=crypto.getRandomValues(new Uint8Array(12));
    const d=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(this.me)},key,new TextEncoder().encode(JSON.stringify(o))));
    const x=new Uint8Array(12+d.length);x.set(iv);x.set(d,12);c.forEach(b=>b.pub(t,x))},
  stop(){this.tok=null;this.key=null;this.c.forEach(c=>c.end());this.c=[];this.up=false}};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')Raum.c.forEach(c=>c.kick())});
