// QR Version 3-L, byte mode, mask 0; supports up to 53 UTF-8 bytes.
function kknQR(value){
 const bytes=[...new TextEncoder().encode(value)];if(bytes.length>53)throw Error('Kode terlalu panjang');
 const bits=[],push=(v,n)=>{for(let i=n-1;i>=0;i--)bits.push((v>>i)&1)};
 push(4,4);push(bytes.length,8);bytes.forEach(b=>push(b,8));push(0,Math.min(4,440-bits.length));while(bits.length%8)bits.push(0);
 let d=[];for(let i=0;i<bits.length;i+=8)d.push(bits.slice(i,i+8).reduce((a,b)=>a*2+b,0));for(let i=0;d.length<55;i++)d.push(i%2?17:236);
 const mul=(x,y)=>{let z=0;while(y){if(y&1)z^=x;y>>=1;x<<=1;if(x&256)x^=285;}return z};
 let g=[1],r=1;for(let i=0;i<15;i++){let n=Array(g.length+1).fill(0);g.forEach((v,j)=>{n[j]^=v;n[j+1]^=mul(v,r)});g=n;r=mul(r,2)}
 let p=d.concat(Array(15).fill(0));for(let i=0;i<55;i++){let f=p[i];g.forEach((v,j)=>p[i+j]^=mul(v,f));}
 const stream=d.concat(p.slice(55)).flatMap(v=>Array.from({length:8},(_,i)=>(v>>(7-i))&1));
 const N=29,a=Array.from({length:N},()=>Array(N).fill(null)),set=(x,y,v)=>{if(x>=0&&x<N&&y>=0&&y<N)a[y][x]=v?1:0};
 for(const [cx,cy] of [[3,3],[25,3],[3,25]])for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){let t=Math.max(Math.abs(dx),Math.abs(dy));set(cx+dx,cy+dy,t!==2&&t!==4)}
 for(let i=8;i<N-8;i++){set(i,6,i%2===0);set(6,i,i%2===0)}
 for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(22+dx,22+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1);
 const f=0x77c4,bit=i=>(f>>i)&1;
 for(let i=0;i<=5;i++)set(8,i,bit(i));set(8,7,bit(6));set(8,8,bit(7));set(7,8,bit(8));for(let i=9;i<15;i++)set(14-i,8,bit(i));
 for(let i=0;i<8;i++)set(N-1-i,8,bit(i));for(let i=8;i<15;i++)set(8,N-15+i,bit(i));set(8,N-8,1);
 let j=0,up=true;for(let x=N-1;x>=1;x-=2){if(x===6)x--;for(let i=0;i<N;i++){let y=up?N-1-i:i;for(let k=0;k<2;k++){let xx=x-k;if(a[y][xx]===null)set(xx,y,(stream[j++]||0)^((xx+y)%2===0?1:0));}}up=!up;}
 let path='';a.forEach((row,y)=>row.forEach((v,x)=>{if(v)path+='M'+(x+4)+' '+(y+4)+'h1v1h-1z'}));
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 37 37" role="img" aria-label="QR kode barang" shape-rendering="crispEdges"><rect width="37" height="37" fill="white"/><path d="'+path+'" fill="black"/></svg>';
}
