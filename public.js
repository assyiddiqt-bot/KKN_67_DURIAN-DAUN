"use strict";
const pubList=document.getElementById('pub-list'),pubStatus=document.getElementById('pub-status'),filter=document.getElementById('pub-filter');let posts=[];
function draw(){pubList.replaceChildren();const chosen=posts.filter(x=>!filter.value||x.category===filter.value);pubStatus.textContent=chosen.length?'':'Belum ada publikasi yang diterbitkan.';
 for(const p of chosen){const article=document.createElement('article'),cat=document.createElement('small'),title=document.createElement('h3'),body=document.createElement('p');cat.textContent=p.category;title.textContent=p.title;body.textContent=p.body;article.append(cat,title,body);
 if(p.link){try{const u=new URL(p.link);if(u.protocol==='https:'){const a=document.createElement('a');a.href=u.href;a.rel='noopener noreferrer';a.target='_blank';a.textContent='Lihat selengkapnya';article.append(a)}}catch{}}
 pubList.append(article)}
}
filter.onchange=draw;
(async()=>{try{if(!window.kknClient)throw Error('Konfigurasi belum tersedia.');const client=window.kknClient;const {data,error}=await client.from('kkn_public_posts').select('id,title,category,body,link,created_at').eq('published',true).order('created_at',{ascending:false});if(error)throw error;posts=data;draw()}catch(e){pubStatus.textContent='Publikasi belum tersedia saat ini.'}})();
