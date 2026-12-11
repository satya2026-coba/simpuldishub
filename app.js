// SIMPUL DISHUB — client portal
const API_URL = "https://script.google.com/macros/s/AKfycbzvWWAu8AxtPnCUk9METi_d2lDV0eiMzHaAhFTkg6zdLQRp5Gvk3n51LK4XCajNzBzu/exec"; // Ganti dengan URL deployment berakhiran /exec.
const DEMO_MODE = !/^https:\/\/.+\/exec(?:\?.*)?$/.test(API_URL);
const categories = ["Perencanaan & Penganggaran","Evaluasi Kinerja","Sekretariat","Lalu Lintas","Angkutan","Prasarana","Keselamatan","Regulasi & SOP"];
const demoDocs = [
{id:"D001",name:"Rencana Strategis Dinas Perhubungan",category:categories[0],year:"2026",date:"2026-01-15",type:"PDF",url:"#"},
{id:"D002",name:"Rencana Kerja (Renja) Tahun 2026",category:categories[0],year:"2026",date:"2026-01-20",type:"PDF",url:"#"},
{id:"D003",name:"Dokumen Pelaksanaan Anggaran (DPA)",category:categories[0],year:"2026",date:"2026-02-03",type:"PDF",url:"#"},
{id:"D004",name:"Laporan Kinerja Instansi Pemerintah",category:categories[1],year:"2025",date:"2026-02-12",type:"PDF",url:"#"},
{id:"D005",name:"Standar Operasional Prosedur Pelayanan",category:categories[7],year:"2025",date:"2026-03-01",type:"PDF",url:"#"},
{id:"D006",name:"Data Inventaris Perlengkapan Jalan",category:categories[5],year:"2026",date:"2026-03-08",type:"XLSX",url:"#"},
{id:"D007",name:"Laporan Kegiatan Keselamatan Jalan",category:categories[6],year:"2026",date:"2026-03-10",type:"PDF",url:"#"},
{id:"D008",name:"Rekapitulasi Data Angkutan",category:categories[4],year:"2026",date:"2026-03-11",type:"XLSX",url:"#"}
];
let documents=[...demoDocs],activeCategory="Semua",currentUser=null,sessionToken="";
const $=id=>document.getElementById(id);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmtDate=v=>{const d=new Date((v||"")+"T00:00:00");return v&&!isNaN(d)?d.toLocaleDateString("id-ID",{day:"2-digit",month:"short",year:"numeric"}):"-";};
const typeOf=n=>(String(n).split(".").pop()||"FILE").toUpperCase().slice(0,4);
function toast(m){const t=$("toast");t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),3000);}
function setLoggedIn(user,token){currentUser=user;sessionToken=token||"demo-session";localStorage.setItem("simpulSession",JSON.stringify({user,token:sessionToken}));$("loginScreen").hidden=true;$("appShell").hidden=false;$("userName").textContent=user.name;$("userAvatar").textContent=(user.name||"DH").split(/\s+/).map(x=>x[0]).join("").slice(0,2).toUpperCase();$("userRole").textContent=({admin:"Administrator",operator:"Operator",pegawai:"Pegawai"}[user.role]||user.role);const admin=user.role==="admin";$("manageUsersBtn").hidden=!admin;$("navUsers").hidden=!admin;$("uploadBtn").hidden=!(admin||user.role==="operator");render();}
function logout(){localStorage.removeItem("simpulSession");currentUser=null;sessionToken="";$("appShell").hidden=true;$("loginScreen").hidden=false;$("loginPassword").value="";}
async function api(payload){const r=await fetch(API_URL,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(payload)});const data=await r.json();if(!data.ok)throw new Error(data.message||"Permintaan gagal");return data;}
$("loginForm").addEventListener("submit",async e=>{e.preventDefault();const btn=$("loginSubmit"),u=$("loginUsername").value.trim(),p=$("loginPassword").value;$("loginError").textContent="";btn.disabled=true;btn.textContent="Memeriksa akun...";
try{if(DEMO_MODE){if(u!=="admin"||p!=="admin12345")throw new Error("Mode demo: gunakan admin / admin12345.");setLoggedIn({name:"Administrator Demo",username:"admin",role:"admin",department:"Semua Bidang"},"demo-session");toast("Login demo berhasil. Jangan gunakan akun demo untuk produksi.");}
else{const result=await api({action:"login",username:u,password:p});setLoggedIn(result.user,result.token);if(result.user.mustChangePassword)$("forceOldPassword").value=p;await loadRemote();}}
catch(err){$("loginError").textContent=err.message;}finally{btn.disabled=false;btn.innerHTML='Masuk ke portal <span>→</span>'; }});
$("changePasswordBtn").addEventListener("click",async()=>{ $("userDropdown").hidden=true;const oldPassword=prompt("Masukkan password saat ini:");if(oldPassword===null)return;const newPassword=prompt("Masukkan password baru (minimal 10 karakter):");if(newPassword===null)return;if(newPassword.length<10)return toast("Password minimal 10 karakter.");if(DEMO_MODE)return toast("Fitur ganti password tersedia setelah backend diaktifkan.");try{await api({action:"changePassword",token:sessionToken,oldPassword,newPassword});toast("Password berhasil diperbarui.");}catch(e){toast(e.message);}});
$("logoutBtn").addEventListener("click",async()=>{try{if(API_URL&&sessionToken)await api({action:"logout",token:sessionToken});}catch(e){}logout();});
$("userMenuBtn").addEventListener("click",()=>$("userDropdown").hidden=!$("userDropdown").hidden);
$("manageUsersBtn").addEventListener("click",()=>{ $("userDropdown").hidden=true;openUsers();});
$("navUsers").addEventListener("click",openUsers);
function render(){if(!currentUser)return;const q=$("searchInput").value.trim().toLowerCase(),cat=$("categoryFilter").value,year=$("yearFilter").value;let filtered=documents.filter(d=>(activeCategory==="Semua"||d.category===activeCategory)&&(cat==="Semua"||d.category===cat)&&(year==="Semua"||d.year===year)&&[d.name,d.category,d.year].join(" ").toLowerCase().includes(q));
if(currentUser.role==="operator"&&currentUser.department&&currentUser.department!=="Semua Bidang")filtered=filtered.filter(d=>d.category==="Evaluasi Kinerja"?d.department===currentUser.department:(d.category===currentUser.department||d.category==="Sekretariat"));
$("documentRows").innerHTML=filtered.map(d=>`<tr><td><div class="doc-title"><span class="file-type">${esc(d.type||typeOf(d.name))}</span><span>${esc(d.name)}</span></div></td><td><span class="tag">${esc(d.category)}</span></td><td>${esc(d.department||"-")}</td><td>${esc(d.year)}</td><td>${fmtDate(d.date)}</td><td><button class="action-link" data-view="${esc(d.id)}">Lihat</button> <button class="action-link" data-download="${esc(d.id)}">Unduh ↓</button></td></tr>`).join("");$("emptyState").hidden=filtered.length>0;$("resultCount").textContent=`Menampilkan ${filtered.length} dari ${documents.length} dokumen`;$("totalDocs").textContent=documents.length;$("documentHeading").textContent=activeCategory==="Semua"?"Dokumen terbaru":activeCategory;$("documentSubheading").textContent=activeCategory==="Semua"?"Temukan dokumen yang dibutuhkan dengan mudah.":`Dokumen kategori ${activeCategory}.`;$("crumb").textContent=activeCategory==="Semua"?"Beranda":activeCategory;document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.category===activeCategory));}
function setCategory(c){activeCategory=c;$("categoryFilter").value=c==="Semua"?"Semua":c;render();$("documentsSection").scrollIntoView({behavior:"smooth"});$("sidebar").classList.remove("open");}
document.querySelectorAll("[data-category]").forEach(b=>b.addEventListener("click",()=>setCategory(b.dataset.category)));
$("searchInput").addEventListener("input",render);$("categoryFilter").addEventListener("change",render);$("yearFilter").addEventListener("change",render);$("exploreBtn").addEventListener("click",()=>$("categoriesSection").scrollIntoView({behavior:"smooth"}));$("mobileMenu").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
categories.forEach(c=>{$("categoryFilter").add(new Option(c,c));$("docCategory").add(new Option(c,c));});
$("docCategory").addEventListener("change",syncDepartmentField);
async function loadRemote(){if(!API_URL)return;try{const data=await api({action:"list",token:sessionToken});documents=data.documents||[];render();$("lastUpdate").textContent="Tersinkron";}catch(e){toast(e.message);if(/sesi|token/i.test(e.message))logout();}}
function syncDepartmentField(){const show=$("docCategory").value==="Evaluasi Kinerja";$("departmentField").hidden=!show;$("docDepartment").required=show;if(!show)$("docDepartment").value="";}
function openUpload(){$("uploadModal").hidden=false;syncDepartmentField();}function closeUpload(){$("uploadModal").hidden=true;$("uploadForm").reset();$("fileLabel").textContent="Pilih berkas untuk diunggah";syncDepartmentField();}
$("uploadBtn").addEventListener("click",openUpload);$("closeModal").addEventListener("click",closeUpload);$("cancelUpload").addEventListener("click",closeUpload);$("uploadModal").addEventListener("click",e=>{if(e.target===$("uploadModal"))closeUpload();});$("docFile").addEventListener("change",()=>$("fileLabel").textContent=$("docFile").files[0]?.name||"Pilih berkas untuk diunggah");
async function fetchDocumentBlob(doc){
  if(DEMO_MODE) throw new Error("Mode demo aktif. Isi URL Web App Apps Script pada app.js agar dokumen dapat dibuka.");
  const result=await api({action:"getFile",token:sessionToken,id:doc.id});
  const binary=atob(result.base64), bytes=new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++) bytes[i]=binary.charCodeAt(i);
  return {blob:new Blob([bytes],{type:result.mimeType||"application/octet-stream"}),fileName:result.fileName||doc.name};
}
let activePreviewUrl=null;
async function viewDocument(doc){
  const modal=$("previewModal"),frame=$("previewFrame"),title=$("previewTitle");
  title.textContent=doc.name;modal.hidden=false;frame.removeAttribute("src");
  $("previewMessage").textContent="Memuat dokumen...";
  try{
    const fileData=await fetchDocumentBlob(doc),blob=fileData.blob;activePreviewUrl=URL.createObjectURL(blob);
    const canPreview=blob.type==="application/pdf"||blob.type.startsWith("image/");
    if(canPreview){frame.src=activePreviewUrl;frame.hidden=false;$("previewMessage").hidden=true;}
    else{frame.hidden=true;$("previewMessage").hidden=false;$("previewMessage").textContent="Pratinjau langsung belum didukung untuk format ini. Gunakan tombol Unduh.";}
    $("previewDownload").onclick=()=>downloadBlob(blob,fileData.fileName);
  }catch(err){$("previewMessage").hidden=false;$("previewMessage").textContent=err.message;frame.hidden=true;}
}
function downloadBlob(blob,name){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name||"dokumen";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);}
async function downloadDocument(doc){try{const fileData=await fetchDocumentBlob(doc);downloadBlob(fileData.blob,fileData.fileName);toast("Unduhan dimulai.");}catch(err){toast(err.message);}}
$("documentRows").addEventListener("click",async e=>{const view=e.target.closest("[data-view]"),down=e.target.closest("[data-download]");if(!view&&!down)return;const id=(view||down).dataset[view?"view":"download"],doc=documents.find(x=>x.id===id);if(!doc)return;if(view)await viewDocument(doc);else await downloadDocument(doc);});
function closePreview(){ $("previewModal").hidden=true;$("previewFrame").removeAttribute("src");if(activePreviewUrl){URL.revokeObjectURL(activePreviewUrl);activePreviewUrl=null;} }
$("closePreview").addEventListener("click",closePreview);$("previewModal").addEventListener("click",e=>{if(e.target===$("previewModal"))closePreview();});
$("uploadForm").addEventListener("submit",async e=>{e.preventDefault();const f=$("docFile").files[0];if(!f)return;if(f.size>10*1024*1024)return toast("Ukuran maksimal 10 MB.");const doc={name:$("docName").value.trim(),category:$("docCategory").value,department:$("docCategory").value==="Evaluasi Kinerja"?$("docDepartment").value:"",year:$("docYear").value,description:$("docDescription").value,date:new Date().toISOString().slice(0,10)};if(doc.category==="Evaluasi Kinerja"&&!doc.department){toast("Pilih bidang/unit kerja terlebih dahulu.");return;}const btn=$("submitUpload");btn.disabled=true;btn.textContent="Menyimpan...";
try{if(DEMO_MODE){documents.unshift({...doc,id:"DEMO-"+Date.now(),type:typeOf(f.name),url:"#"});}else{const base64=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(",")[1]);r.onerror=no;r.readAsDataURL(f);});await api({action:"upload",token:sessionToken,...doc,fileName:f.name,mimeType:f.type,base64});await loadRemote();}render();closeUpload();toast(DEMO_MODE?"Dokumen masuk daftar demo sementara.":"Dokumen tersimpan di Google Drive.");}catch(err){toast(err.message);}finally{btn.disabled=false;btn.innerHTML='Simpan dokumen <span>→</span>'; }});
function openUsers(){$("usersModal").hidden=false;loadUsers();}
$("closeUsersModal").addEventListener("click",()=>$("usersModal").hidden=true);
async function loadUsers(){if(DEMO_MODE){$("userList").innerHTML='<div class="form-note">Manajemen akun hanya tersedia setelah backend Google Apps Script diaktifkan.</div>';return;}try{const r=await api({action:"users",token:sessionToken});$("userList").innerHTML=r.users.map(u=>`<div class="user-row"><div><b>${esc(u.name)}</b><small>${esc(u.username)} · ${esc(u.role)} · ${esc(u.department)}</small></div><div class="user-actions"><button data-reset="${esc(u.username)}">Reset password</button><button data-disable="${esc(u.username)}">Nonaktifkan</button></div></div>`).join("")||"Belum ada pengguna."; }catch(e){toast(e.message);}}
$("userForm").addEventListener("submit",async e=>{e.preventDefault();if(DEMO_MODE)return toast("Aktifkan backend untuk membuat akun.");try{await api({action:"createUser",token:sessionToken,name:$("newFullName").value,username:$("newUsername").value.trim(),password:$("newUserPassword").value,role:$("newUserRole").value,department:$("newUserDepartment").value});$("userForm").reset();toast("Akun pengguna berhasil dibuat.");loadUsers();}catch(err){toast(err.message);}});
$("userList").addEventListener("click",async e=>{const reset=e.target.closest("[data-reset]");if(reset){const username=reset.dataset.reset;if(!confirm("Buat password sementara baru untuk "+username+"? Password lama akan langsung tidak berlaku."))return;try{const result=await api({action:"resetUserPassword",token:sessionToken,username});$("tempPasswordValue").textContent=result.temporaryPassword;$("tempPasswordModal").hidden=false;loadUsers();}catch(err){toast(err.message);}return;}const b=e.target.closest("[data-disable]");if(!b)return;if(!confirm("Nonaktifkan akun "+b.dataset.disable+"?"))return;try{await api({action:"disableUser",token:sessionToken,username:b.dataset.disable});toast("Akun dinonaktifkan.");loadUsers();}catch(err){toast(err.message);}});
$("closeTempPassword").addEventListener("click",()=>$("tempPasswordModal").hidden=true);
$("copyTempPassword").addEventListener("click",()=>{const v=$("tempPasswordValue").textContent;navigator.clipboard?.writeText(v).then(()=>toast("Password sementara disalin.")).catch(()=>toast("Silakan salin password secara manual."));});
$("forcePasswordForm").addEventListener("submit",async e=>{e.preventDefault();const oldPassword=$("forceOldPassword").value,newPassword=$("forceNewPassword").value,confirmPassword=$("forceConfirmPassword").value;if(newPassword!==confirmPassword){$("forcePasswordError").textContent="Konfirmasi password tidak sama.";return;}try{await api({action:"changePassword",token:sessionToken,oldPassword,newPassword});currentUser.mustChangePassword=false;localStorage.setItem("simpulSession",JSON.stringify({user:currentUser,token:sessionToken}));$("forcePasswordModal").hidden=true;$("forcePasswordForm").reset();toast("Password berhasil diganti.");}catch(err){$("forcePasswordError").textContent=err.message;}});
(async()=>{const saved=localStorage.getItem("simpulSession");if(!saved)return;try{const s=JSON.parse(saved);if(DEMO_MODE&&s.token==="demo-session"){setLoggedIn(s.user,s.token);return;}if(API_URL){const v=await api({action:"verify",token:s.token});setLoggedIn(v.user,s.token);await loadRemote();}else logout();}catch(e){logout();}})();
