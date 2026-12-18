// Klinik SehatKita - aplikasi demonstrasi LocalStorage
(() => {
const session=getSession();
if(!session){location.replace("login.html");return}
const $=s=>document.querySelector(s);
const KEYS={pasien:"sk_pasien",jadwal:"sk_jadwal",rekam:"sk_rekam"};
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||"[]")}catch{return[]}};
const write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
let page="dashboard";
$("#currentUser").textContent=session.username;
$("#userInitial").textContent=session.username.slice(0,1).toUpperCase();
$("#logoutBtn").addEventListener("click",()=>{if(confirm("Yakin ingin keluar?"))logout()});
$("#menuToggle").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
document.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",e=>{
 e.preventDefault();const target=b.dataset.page;if(!target)return;showPage(target);$("#sidebar").classList.remove("open");
}));
function showPage(target){page=target;document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===target));
 const titles={dashboard:"Dashboard",pasien:"Data Pasien",jadwal:"Jadwal Kunjungan",rekam:"Rekam Medis",laporan:"Laporan"};
 $("#pageTitle").textContent=titles[target];render();}
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function fmtDate(v){if(!v)return"-";const d=new Date(v+"T00:00:00");return isNaN(d)?"-":d.toLocaleDateString("id-ID",{day:"2-digit",month:"short",year:"numeric"})}
function all(){return {pasien:read(KEYS.pasien),jadwal:read(KEYS.jadwal),rekam:read(KEYS.rekam)}}
function render(){const data=all();if(page==="dashboard")dashboard(data);if(page==="pasien")patientsPage(data.pasien);if(page==="jadwal")schedulePage(data);if(page==="rekam")recordsPage(data);if(page==="laporan")reportsPage(data)}
function heading(kicker,title,desc,button=""){return `<div class="page-heading"><div><div class="eyebrow">${kicker}</div><h1>${title}</h1><p>${desc}</p></div>${button}</div>`}
function stat(label,num,icon,foot){return `<div class="stat-card"><div class="stat-label">${label}<span class="stat-icon">${icon}</span></div><div class="stat-number">${num}</div><div class="stat-foot">${foot}</div></div>`}
function dashboard(d){
 const today=new Date().toISOString().slice(0,10),todayVisits=d.jadwal.filter(x=>x.date===today).length;
 $("#pageContent").innerHTML=heading("RINGKASAN KLINIK","Selamat datang, "+esc(session.username)+"!","Berikut ringkasan aktivitas Klinik Indah Purnama hari ini.",`<button class="btn btn-blue" data-add="pasien">＋ Tambah pasien</button>`)+
 `<div class="stats-grid">${stat("Total pasien",d.pasien.length,"♙","Pasien terdaftar")}${stat("Jadwal hari ini",todayVisits,"▣","Kunjungan terjadwal")}${stat("Total rekam medis",d.rekam.length,"▤","Catatan pemeriksaan")}${stat("Jadwal menunggu",d.jadwal.filter(x=>x.status==="Menunggu").length,"◷","Perlu ditindaklanjuti")}</div>
 <div class="dashboard-grid"><section class="panel"><div class="panel-head"><div><h2>Menu cepat</h2><p>Pilih bagian yang ingin dikelola.</p></div></div><div class="panel-body"><div class="quick-grid">${quick("♙","Data Pasien","Kelola informasi pasien","pasien")}${quick("▣","Jadwal Kunjungan","Atur jadwal pasien","jadwal")}${quick("▤","Rekam Medis","Catatan pemeriksaan","rekam")}${quick("▥","Laporan","Rekap dan cetak data","laporan")}</div></div></section>
 <section class="panel"><div class="panel-head"><div><h2>Jadwal terbaru</h2><p>Daftar kunjungan yang terakhir dibuat.</p></div></div>${d.jadwal.length?`<div class="panel-body">${d.jadwal.slice().sort((a,b)=>(b.date||"").localeCompare(a.date||"")).slice(0,5).map(x=>`<p><b>${esc(x.patientName)}</b><br><small class="muted">${fmtDate(x.date)} · ${esc(x.time)} · ${esc(x.status)}</small></p>`).join("")}</div>`:`<div class="panel-body muted">Belum ada jadwal kunjungan.</div>`}</section></div>`;
}
function quick(icon,title,desc,target){return `<a class="quick-link" href="#" data-page="${target}"><span class="quick-icon">${icon}</span><span><b>${title}</b><small>${desc}</small></span></a>`}
function patientsPage(list){
 $("#pageContent").innerHTML=heading("MANAJEMEN DATA","Data Pasien","Tambah, cari, perbarui, dan hapus data pasien.",`<button class="btn btn-blue" data-add="pasien">＋ Tambah pasien</button>`)+
 `<section class="panel"><div class="panel-head"><div><h2>Daftar pasien</h2><p>${list.length} data pasien tersimpan</p></div><div class="toolbar"><input id="searchTable" placeholder="Cari nama / nomor RM..."></div></div><div class="table-wrap"><table><thead><tr><th>NO. RM</th><th>NAMA PASIEN</th><th>USIA</th><th>JENIS KELAMIN</th><th>NO. TELEPON</th><th>AKSI</th></tr></thead><tbody id="tableRows">${patientRows(list)}</tbody></table></div></section>`;
 $("#searchTable").addEventListener("input",e=>$("#tableRows").innerHTML=patientRows(list.filter(p=>(p.name+" "+p.rm).toLowerCase().includes(e.target.value.toLowerCase()))));
}
function patientRows(list){return list.length?list.map(p=>`<tr><td>${esc(p.rm)}</td><td><strong>${esc(p.name)}</strong></td><td>${esc(p.age)} tahun</td><td>${esc(p.gender)}</td><td>${esc(p.phone||"-")}</td><td>${actions("pasien",p.id)}</td></tr>`).join(""):`<tr><td colspan="6" class="table-empty">Belum ada pasien. Klik Tambah pasien untuk memulai.</td></tr>`}
function schedulePage(d){
 const list=d.jadwal;
 $("#pageContent").innerHTML=heading("AGENDA KLINIK","Jadwal Kunjungan","Kelola tanggal, waktu, pasien, dan status kunjungan.",`<button class="btn btn-blue" data-add="jadwal">＋ Tambah jadwal</button>`)+
 `<section class="panel"><div class="panel-head"><div><h2>Daftar jadwal</h2><p>${list.length} jadwal tersimpan</p></div><div class="toolbar"><input id="searchTable" placeholder="Cari nama pasien..."><select id="filterStatus"><option value="">Semua status</option><option>Menunggu</option><option>Diperiksa</option><option>Selesai</option><option>Batal</option></select></div></div><div class="table-wrap"><table><thead><tr><th>TANGGAL</th><th>JAM</th><th>PASIEN</th><th>KEPERLUAN</th><th>STATUS</th><th>AKSI</th></tr></thead><tbody id="tableRows">${scheduleRows(list)}</tbody></table></div></section>`;
 const filter=()=>{const q=$("#searchTable").value.toLowerCase(),s=$("#filterStatus").value;$("#tableRows").innerHTML=scheduleRows(list.filter(x=>x.patientName.toLowerCase().includes(q)&&(!s||x.status===s)))};
 $("#searchTable").addEventListener("input",filter);$("#filterStatus").addEventListener("change",filter);
}
function pill(s){const c=s==="Selesai"?"green":s==="Diperiksa"?"blue":s==="Batal"?"red":"";return `<span class="pill ${c}">${esc(s)}</span>`}
function scheduleRows(list){return list.length?list.slice().sort((a,b)=>(a.date||"").localeCompare(b.date||"")).map(x=>`<tr><td>${fmtDate(x.date)}</td><td>${esc(x.time)}</td><td><strong>${esc(x.patientName)}</strong></td><td>${esc(x.purpose)}</td><td>${pill(x.status)}</td><td>${actions("jadwal",x.id)}</td></tr>`).join(""):`<tr><td colspan="6" class="table-empty">Belum ada jadwal kunjungan.</td></tr>`}
function recordsPage(d){
 const list=d.rekam;
 $("#pageContent").innerHTML=heading("CATATAN PEMERIKSAAN","Rekam Medis","Catat diagnosis dan tindakan berdasarkan kunjungan pasien.",`<button class="btn btn-blue" data-add="rekam">＋ Tambah rekam medis</button>`)+
 `<section class="panel"><div class="panel-head"><div><h2>Riwayat pemeriksaan</h2><p>${list.length} catatan pemeriksaan tersimpan</p></div><div class="toolbar"><input id="searchTable" placeholder="Cari nama pasien..."></div></div><div class="table-wrap"><table><thead><tr><th>TANGGAL</th><th>PASIEN</th><th>KELUHAN</th><th>DIAGNOSIS</th><th>TINDAKAN</th><th>AKSI</th></tr></thead><tbody id="tableRows">${recordRows(list)}</tbody></table></div></section>`;
 $("#searchTable").addEventListener("input",e=>$("#tableRows").innerHTML=recordRows(list.filter(x=>x.patientName.toLowerCase().includes(e.target.value.toLowerCase()))));
}
function recordRows(list){return list.length?list.slice().sort((a,b)=>(b.date||"").localeCompare(a.date||"")).map(x=>`<tr><td>${fmtDate(x.date)}</td><td><strong>${esc(x.patientName)}</strong></td><td>${esc(x.complaint)}</td><td>${esc(x.diagnosis)}</td><td>${esc(x.action)}</td><td>${actions("rekam",x.id)}</td></tr>`).join(""):`<tr><td colspan="6" class="table-empty">Belum ada rekam medis.</td></tr>`}
function reportsPage(d){
 const total=d.pasien.length, visits=d.jadwal.length, records=d.rekam.length;
 $("#pageContent").innerHTML=heading("RINGKASAN DATA","Laporan Klinik","Pilih rentang tanggal, lalu unduh laporan CSV atau cetak menjadi PDF.",`<button class="btn btn-blue" id="printReport">Cetak / Simpan PDF</button> <button class="btn btn-light" id="csvReport">Unduh Excel (CSV)</button>`)+
 `<section class="panel"><div class="panel-head"><div><h2>Filter periode laporan</h2><p>Filter data berdasarkan tanggal.</p></div><div class="toolbar"><input type="date" id="fromDate"><input type="date" id="toDate"><button class="btn btn-light" id="applyReport">Terapkan</button></div></div><div class="panel-body" id="reportContent">${reportBody(d)}</div></section>`;
 $("#applyReport").addEventListener("click",()=>{$("#reportContent").innerHTML=reportBody(filteredData(all(),$("#fromDate").value,$("#toDate").value))});
 $("#printReport").addEventListener("click",()=>window.print());
 $("#csvReport").addEventListener("click",()=>downloadCSV(filteredData(all(),$("#fromDate").value,$("#toDate").value)));
}
function filteredData(d,from,to){const inRange=x=>(!from||x.date>=from)&&(!to||x.date<=to);return {...d,jadwal:d.jadwal.filter(inRange),rekam:d.rekam.filter(inRange)}}
function reportBody(d){return `<div class="report-summary"><div class="report-box"><small>Total pasien terdaftar</small><b>${d.pasien.length}</b></div><div class="report-box"><small>Jumlah kunjungan pada periode</small><b>${d.jadwal.length}</b></div><div class="report-box"><small>Rekam medis pada periode</small><b>${d.rekam.length}</b></div></div><h3 style="font-size:13px">Ringkasan status kunjungan</h3><div class="table-wrap"><table><thead><tr><th>STATUS</th><th>JUMLAH</th></tr></thead><tbody>${["Menunggu","Diperiksa","Selesai","Batal"].map(s=>`<tr><td>${s}</td><td>${d.jadwal.filter(x=>x.status===s).length}</td></tr>`).join("")}</tbody></table></div>`}
function downloadCSV(d){const rows=[["LAPORAN KLINIK SEHATKITA"],[],["RINGKASAN"],["Total pasien",d.pasien.length],["Jumlah kunjungan",d.jadwal.length],["Jumlah rekam medis",d.rekam.length],[],["JADWAL"],["Tanggal","Jam","Pasien","Keperluan","Status"],...d.jadwal.map(x=>[x.date,x.time,x.patientName,x.purpose,x.status]),[],["REKAM MEDIS"],["Tanggal","Pasien","Keluhan","Diagnosis","Tindakan"],...d.rekam.map(x=>[x.date,x.patientName,x.complaint,x.diagnosis,x.action])];const csv=rows.map(r=>r.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\r\n");const blob=new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="laporan-klinik-sehatkita.csv";a.click();URL.revokeObjectURL(a.href);toast("Laporan CSV berhasil dibuat.")}
function actions(type,id){return `<div class="row-actions"><button data-edit="${type}" data-id="${id}">Edit</button><button class="delete" data-delete="${type}" data-id="${id}">Hapus</button></div>`}
function openForm(type,id=null){
 const d=all(),key=KEYS[type],old=id?d[type].find(x=>x.id===id):null;
 if(id&&!old)return;
 const titles={pasien:"Data Pasien",jadwal:"Jadwal Kunjungan",rekam:"Rekam Medis"};
 let fields="";
 const input=(name,label,value="",kind="text",required=true,full=false,extra="")=>`<div class="field ${full?"full":""}"><label>${label}</label><input class="form-control" name="${name}" type="${kind}" value="${esc(value)}" ${required?"required":""} ${extra}></div>`;
 const area=(name,label,value="",full=true)=>`<div class="field ${full?"full":""}"><label>${label}</label><textarea class="form-control" name="${name}" rows="3" required>${esc(value)}</textarea></div>`;
 const select=(name,label,options,value="",full=false)=>`<div class="field ${full?"full":""}"><label>${label}</label><select class="form-control" name="${name}" required>${options.map(o=>`<option ${o===value?"selected":""}>${o}</option>`).join("")}</select></div>`;
 if(type==="pasien")fields=input("name","Nama lengkap",old?.name,"text",true,true)+input("age","Usia",old?.age,"number",true,false,'min="0" max="120"')+select("gender","Jenis kelamin",["Laki-laki","Perempuan"],old?.gender||"")+input("phone","Nomor telepon",old?.phone||"", "tel",false)+input("address","Alamat",old?.address||"", "text",false,true)+input("rm","Nomor rekam medis",old?.rm||`SK-${String(Date.now()).slice(-6)}`,"text",true,true);
 if(type==="jadwal")fields=select("patientId","Pasien",d.pasien.map(p=>p.id+"|"+p.name),old?old.patientId+"|"+old.patientName:"",true)+input("date","Tanggal",old?.date||new Date().toISOString().slice(0,10),"date")+input("time","Jam",old?.time||"09:00","time")+input("purpose","Keperluan",old?.purpose||"","text",true,true)+select("status","Status",["Menunggu","Diperiksa","Selesai","Batal"],old?.status||"Menunggu",true);
 if(type==="rekam")fields=select("patientId","Pasien",d.pasien.map(p=>p.id+"|"+p.name),old?old.patientId+"|"+old.patientName:"",true)+input("date","Tanggal pemeriksaan",old?.date||new Date().toISOString().slice(0,10),"date")+area("complaint","Keluhan",old?.complaint||"")+area("diagnosis","Diagnosis",old?.diagnosis||"")+area("action","Tindakan / resep",old?.action||"");
 if(type!=="pasien"&&d.pasien.length===0){toast("Tambahkan data pasien terlebih dahulu.");return}
 $("#modalRoot").innerHTML=`<div class="modal-backdrop show" id="formBackdrop"><div class="modal"><div class="modal-header"><h2>${old?"Edit":"Tambah"} ${titles[type]}</h2><button class="close-btn" type="button" id="closeModal">✕</button></div><form id="dataForm"><div class="form-grid">${fields}</div><div class="form-actions"><button class="btn btn-light" type="button" id="cancelModal">Batal</button><button class="btn btn-blue" type="submit">Simpan</button></div></form></div></div>`;
 const close=()=>$("#modalRoot").innerHTML="";$("#closeModal").onclick=close;$("#cancelModal").onclick=close;$("#formBackdrop").addEventListener("click",e=>{if(e.target.id==="formBackdrop")close()});
 $("#dataForm").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.target),obj=Object.fromEntries(f.entries());if(type!=="pasien"){const [pid,pname]=obj.patientId.split("|");obj.patientId=pid;obj.patientName=pname}else{obj.age=Number(obj.age)}
 if(type==="jadwal"||type==="rekam"){const p=d.pasien.find(x=>String(x.id)===String(obj.patientId));if(!p){toast("Pasien tidak ditemukan.");return}obj.patientName=p.name}
 if(old){Object.assign(old,obj)}else{obj.id=Date.now();d[type].unshift(obj)}write(key,d[type]);close();render();toast(old?"Data berhasil diperbarui.":"Data berhasil ditambahkan.");
 });
}
function remove(type,id){const d=all(),item=d[type].find(x=>x.id===id);if(!item)return;if(!confirm("Hapus data ini? Tindakan ini tidak dapat dibatalkan."))return;write(KEYS[type],d[type].filter(x=>x.id!==id));render();toast("Data berhasil dihapus.")}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2400)}
document.addEventListener("click",e=>{
 const add=e.target.closest("[data-add]");if(add){openForm(add.dataset.add);return}
 const edit=e.target.closest("[data-edit]");if(edit){openForm(edit.dataset.edit,Number(edit.dataset.id));return}
 const del=e.target.closest("[data-delete]");if(del){remove(del.dataset.delete,Number(del.dataset.id));return}
 const nav=e.target.closest(".quick-link");if(nav){e.preventDefault();showPage(nav.dataset.page)}
});
showPage("dashboard");
})();