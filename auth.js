"use strict";
const client=window.kknClient, form=document.getElementById('auth-form'), statusEl=document.getElementById('auth-status'), submit=document.getElementById('auth-submit');
const el=id=>document.getElementById(id);
let mode='login',busy=false;
function say(s,error=false){statusEl.textContent=s;statusEl.classList.toggle('error',error)}
function setMode(m){
 if(busy)return;
 mode=m;el('register-fields').hidden=m!=='register';el('confirm-label').hidden=m!=='register';
 for(const name of ['name','major','division','confirm']){form.elements[name].required=m==='register';form.elements[name].disabled=m!=='register';}
 el('tab-login').classList.toggle('active',m==='login');el('tab-register').classList.toggle('active',m==='register');
 form.elements.password.autocomplete=m==='register'?'new-password':'current-password';
 form.elements.password.value='';form.elements.confirm.value='';
 submit.textContent=m==='register'?'Daftar akun':'Masuk';say('');
}
for(const d of KKN_DIVISIONS)el('division').add(new Option(d,d));
el('tab-login').onclick=()=>setMode('login');el('tab-register').onclick=()=>setMode('register');setMode('login');
async function profile(user){
 const {data,error}=await client.from('kkn_profiles').select('approved,nim').eq('id',user.id).single();
 if(error)throw error;
 if(data.approved)location.replace('dashboard.html');
 else{await client.auth.signOut({scope:'local'});say('Akun belum disetujui. Hubungi admin Kelompok 48 untuk verifikasi identitas, lalu masuk kembali.');}
}
if(!client){say(window.KKN_ERROR||'Supabase belum dikonfigurasi. Ikuti README terlebih dahulu.',true);for(const x of document.querySelectorAll('.login-box input,.login-box button,.login-box select'))x.disabled=true}
else{
 form.onsubmit=async e=>{
  e.preventDefault();if(busy)return;busy=true;submit.disabled=true;submit.classList.add('is-busy');submit.setAttribute('aria-busy','true');say('Memproses autentikasi…');
  const v=Object.fromEntries(new FormData(form));
  try{
   if(!/^[0-9]{9,15}$/.test(v.nim))throw Error('Masukkan NIM yang benar (9–15 digit).');
   if(new TextEncoder().encode(v.password).length>72)throw Error('Kata sandi maksimal 72 byte.');
   const email=kknAlias(v.nim);
   if(mode==='register'){
    if(v.password!==v.confirm)throw Error('Ulangi kata sandi dengan benar.');
    if(!v.name.trim()||!v.major.trim())throw Error('Nama dan jurusan wajib diisi.');
    const {data,error}=await client.auth.signUp({email,password:v.password,options:{data:{name:v.name.trim(),nim:v.nim,major:v.major.trim(),division:v.division}}});
    if(error)throw error;
    if(!data.session){say('Konfirmasi email Supabase masih aktif. Hubungi admin untuk menyelesaikan konfigurasi.',true);return}
    await client.auth.signOut({scope:'local'});form.reset();busy=false;setMode('login');form.elements.nim.value=v.nim;say('Pendaftaran berhasil. Tunggu persetujuan admin sebelum login.');
   }else{
    const {data,error}=await client.auth.signInWithPassword({email,password:v.password});
    if(error)throw error;
    await profile(data.user);
   }
  }catch(err){
    const msg=err.message||'Terjadi kesalahan.';
    say(/invalid login credentials/i.test(msg)?'NIM atau kata sandi tidak benar.':/already registered|already exists/i.test(msg)?'NIM ini sudah terdaftar. Silakan login atau hubungi admin.':msg,true);
  }finally{busy=false;submit.disabled=false;submit.classList.remove('is-busy');submit.removeAttribute('aria-busy');form.elements.password.value='';form.elements.confirm.value=''}
 };
 el('reset').onclick=()=>say('Karena login tidak memakai email, pemulihan mandiri tidak tersedia. Hubungi admin untuk verifikasi identitas dan pendaftaran ulang. Jangan kirim kata sandi.');
 client.auth.getSession().then(({data})=>{if(data.session)profile(data.session.user).catch(e=>say(e.message,true))});
}
