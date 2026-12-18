// Autentikasi demo berbasis LocalStorage. Bukan untuk keamanan produksi.
const DEMO_USERS = [
  { username: "admin", password: "admin" },
  { username: "indah.purnama", password: "indah123" },
  { username: "fitri", password: "fitri123" }
];
const SESSION_KEY = "sehKita_session";
function getSession(){ try{return JSON.parse(localStorage.getItem(SESSION_KEY)||"null")}catch{return null} }
function logout(){localStorage.removeItem(SESSION_KEY);location.href="login.html"}
if(document.getElementById("loginForm")){
  if(getSession()) location.href="index.html";
  document.getElementById("togglePassword").addEventListener("click",()=>{
    const p=document.getElementById("password");p.type=p.type==="password"?"text":"password";
  });
  document.getElementById("loginForm").addEventListener("submit",e=>{
    e.preventDefault();
    const username=document.getElementById("username").value.trim();
    const password=document.getElementById("password").value;
    const user=DEMO_USERS.find(u=>u.username===username&&u.password===password);
    const error=document.getElementById("loginError");
    if(!user){error.textContent="Username atau password tidak sesuai.";return}
    localStorage.setItem(SESSION_KEY,JSON.stringify({username:user.username,loginAt:new Date().toISOString()}));
    location.href="index.html";
  });
}