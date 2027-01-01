"use strict";
function gateMessage(message){
 document.body.classList.add('locked');window.kknLoad(message,0,true);
}
let userId;
async function refresh(quiet=false){
 if(saving||loading||$('modal').open||(!quiet&&page==='access'))return;
 if(quiet&&(document.activeElement?.matches('input,textarea,select')||page==='access'||extraPages[page]||v5Pages[page]||v10Pages[page]||v11Pages[page]||v12Pages[page]))return;
 loading=true;
 try{
  currentProfile=await getProfile(userId);
  await loadData();if(v5Pages[page]||page==='report10'||page==='report11')await v5Load(true);if(v10Pages[page]||page==='dashboard'||page==='timeline11'||page==='report11')await v10Load(true);if(v11Pages[page]||page==='dashboard')await v11Load(true);if(v12Pages[page]||v12DPL())await v12Load(true);render();if(!quiet)toast('Data terbaru dimuat.');
 }catch(e){if(!quiet)toast(e.message);if(/akses|disetujui/i.test(e.message)){data=normalizeGroup(initial());baseline=null;gateMessage(e.message)}}
 finally{loading=false}
}
async function start(){
 if(!db){gateMessage(window.KKN_ERROR||'Supabase belum dikonfigurasi. Ikuti README.');return}
 try{
  window.kknLoad('Memeriksa sesi autentikasi…',30);const {data:session,error}=await db.auth.getSession();if(error)throw error;
  if(!session.session){location.replace('index.html');return}
  userId=session.session.user.id;window.kknLoad('Memverifikasi akun dan hak akses…',55);currentProfile=await getProfile(userId);window.kknLoad('Memuat data kelompok…',75);await loadData();
  if(currentProfile.role==='admin'){navGroups.push(['ADMIN AKUN',[['access','Persetujuan akun','members']]]);navs.push(['access','Persetujuan akun']);await loadAccounts()}
  $('identity').innerHTML='<div class="avatar">48</div><div><strong>'+esc(currentProfile.name||'Peserta KKN')+'</strong><small>'+esc(currentProfile.division)+' · '+esc(currentProfile.role)+'</small></div>';
  window.kknLoad('Workspace siap digunakan',100);render();document.body.classList.remove('locked');
  $('refresh').onclick=()=>refresh(false);
  $('change-password').onclick=()=>openForm('Ganti kata sandi',[
    field('old','Kata sandi lama','password',''),
    field('password','Kata sandi baru (minimal 8 karakter)','password',''),
    field('confirm','Ulangi kata sandi baru','password','')
  ],async v=>{
    if(v.password.length<8||new TextEncoder().encode(v.password).length>72)throw Error('Gunakan kata sandi minimal 8 karakter, maksimal 72 byte.');
    if(v.password!==v.confirm)throw Error('Kata sandi baru tidak sama.');
    const {error:loginError}=await db.auth.signInWithPassword({email:kknAlias(currentProfile.nim),password:v.old});
    if(loginError)throw Error('Kata sandi lama tidak benar atau koneksi gagal.');
    const {error}=await db.auth.updateUser({password:v.password});
    if(error)throw error;
    $('form').reset();toast('Kata sandi berhasil diubah.');
  });
  $('logout').onclick=async()=>{const {error}=await db.auth.signOut();if(error)toast(error.message);else location.replace('index.html')};
  db.auth.onAuthStateChange((event)=>{if(event==='SIGNED_OUT')location.replace('index.html')});
  setInterval(()=>refresh(true),15000);
 }catch(e){gateMessage('Tidak dapat membuka dashboard: '+e.message)}
}
start();
