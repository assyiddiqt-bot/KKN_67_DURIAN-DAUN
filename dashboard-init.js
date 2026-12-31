"use strict";
function gateMessage(message){
 document.body.classList.add('locked');$('gate').textContent=message+' ';
 const a=document.createElement('a');a.href='index.html';a.textContent='Kembali ke halaman login';$('gate').append(a);
}
let userId;
async function refresh(quiet=false){
 if(saving||loading||$('modal').open||(!quiet&&page==='access'))return;
 if(quiet&&(document.activeElement?.matches('input,textarea,select')||page==='access'||extraPages[page]))return;
 loading=true;
 try{
  currentProfile=await getProfile(userId);
  await loadData();render();if(!quiet)toast('Data terbaru dimuat.');
 }catch(e){if(!quiet)toast(e.message);if(/akses|disetujui/i.test(e.message)){data=normalizeGroup(initial());baseline=null;gateMessage(e.message)}}
 finally{loading=false}
}
async function start(){
 if(!db){gateMessage(window.KKN_ERROR||'Supabase belum dikonfigurasi. Ikuti README.');return}
 try{
  const {data:session,error}=await db.auth.getSession();if(error)throw error;
  if(!session.session){location.replace('index.html');return}
  userId=session.session.user.id;currentProfile=await getProfile(userId);await loadData();
  if(currentProfile.role==='admin'){navGroups.push(['ADMIN AKUN',[['access','Persetujuan akun','members']]]);navs.push(['access','Persetujuan akun']);await loadAccounts()}
  $('identity').innerHTML='<div class="avatar">48</div><div><strong>'+esc(currentProfile.name||'Peserta KKN')+'</strong><small>'+esc(currentProfile.division)+' · '+esc(currentProfile.role)+'</small></div>';
  render();document.body.classList.remove('locked');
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
