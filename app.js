(function () {
  "use strict";
  var CONFIG = window.HELLS_CONFIG || {};
  var FILES = window.HELLS_FILES || {};
  var STORE = "hells-stars:preferences:v3";
  var defaults = { theme: "light", name: "", animations: true, compact: false, tab: "funciones", selects: { device: "iphone", "os-version": "ios-27.3", config: "standard", "aim-profile": "none" }, toggles: {} };
  var state = load(), verifiedKey = "", keyVisible = false, verifiedLicense = null, toastTimer, avatarData = "";
  var securityItems = [
    { id: "security-antiban", label: "Antiban", desc: "Información general sobre las reglas y la seguridad de la cuenta." },
    { id: "security-spectator", label: "Modo espectador", desc: "Opción informativa relacionada con las partidas." },
    { id: "privacy-device", label: "Privacidad del dispositivo", desc: "Consulta información de privacidad del dispositivo." },
    { id: "privacy-protection", label: "Protección de privacidad", desc: "Recomendaciones generales para proteger tus datos." }
  ];
  var matchItems = [
    { id: "match-panel", label: "Panel", desc: "Acceso a los recursos y al contenido disponible." },
    { id: "match-aimbot-esp", label: "Aimbot y ESP", desc: "Opción de la interfaz; no automatiza acciones ni modifica el juego." },
    { id: "match-fps", label: "Indicador de FPS", desc: "Indicador informativo; la web no modifica los FPS del juego." }
  ];
  var textureItems = [
    { id: "texture-santino", label: "Textura Santino", desc: "Recurso visual, si está disponible." },
    { id: "texture-mordecai", label: "Textura Mordecai", desc: "Recurso visual, si está disponible." },
    { id: "texture-spiderman", label: "Textura Spider-Man", desc: "Recurso visual, si está disponible." },
    { id: "texture-alienx", label: "Textura Alien-X", desc: "Recurso visual, si está disponible." }
  ];
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function load() {
    try { var s = JSON.parse(localStorage.getItem(STORE) || "null"); if (!s) return clone(defaults);
      return { theme: s.theme === "dark" ? "dark" : "light", name: typeof s.name === "string" ? s.name.slice(0,24) : "", animations: s.animations !== false, compact: !!s.compact, tab: ["funciones","partidas","config"].includes(s.tab) ? s.tab : "funciones", selects: Object.assign({}, defaults.selects, s.selects || {}), toggles: s.toggles && typeof s.toggles === "object" ? s.toggles : {} };
    } catch (_) { return clone(defaults); }
  }
  function save() { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (_) { toast("No se pudieron guardar los cambios en este navegador."); } }
  function toast(msg) { var el=document.getElementById("toast"); el.textContent=msg; el.classList.add("show"); clearTimeout(toastTimer); toastTimer=setTimeout(function(){el.classList.remove("show");},2400); }
  function icon(name) {
    var paths = {
      shield:'<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
      eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
      lock:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
      gamepad:'<path d="M7 8h10a4 4 0 0 1 4 5l-1 4a2 2 0 0 1-3.5.8L15 16H9l-1.5 1.8A2 2 0 0 1 4 17l-1-4a4 4 0 0 1 4-5Z"/><path d="M8 11v4m-2-2h4m7-1h.01m2 2h.01"/>',
      image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
      settings:'<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.6-1.4-2.4L7.3 15a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.7-1L11 7.3h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.6 1.4 2.4-1.4 1.1a8 8 0 0 1-.1 2Z"/>',
      phone:'<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M10 18h4"/>',
      calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
      clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      user:'<circle cx="12" cy="8" r="3.5"/><path d="M4.5 20c1.2-3.5 3.7-5.2 7.5-5.2s6.3 1.7 7.5 5.2"/>',
      copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
      store:'<path d="M3 10h18l-2-6H5zM5 10v10h14V10m-9 10v-6h4v6"/>',
      sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>',
      moon:'<path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"/>',
      check:'<path d="m5 12 4 4L19 6"/>', info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>'
    };
    return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(paths[name]||paths.info)+'</svg>';
  }
  function applyTheme() {
    var dark=state.theme==="dark"; document.body.classList.toggle("dark",dark); document.body.classList.toggle("compact",state.compact); document.body.classList.toggle("no-animations",!state.animations);
    document.querySelector('meta[name="theme-color"]').content=dark?"#000000":"#ffffff";
    document.getElementById("themeQuick").innerHTML=icon(dark?"sun":"moon");
    document.querySelectorAll("[data-theme]").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.theme===state.theme));});
  }
  function makeSwitch(item,hostId,iconName) {
    var card=document.createElement("div"); card.className="card";
    var ic=document.createElement("span"); ic.className="item-icon"; ic.innerHTML=icon(iconName);
    var text=document.createElement("div"); text.className="card-main";
    var h=document.createElement("h3"); h.textContent=item.label; var p=document.createElement("p"); p.textContent=item.desc; text.append(h,p);
    var btn=document.createElement("button"); btn.className="switch"; btn.type="button"; btn.dataset.toggle=item.id; btn.setAttribute("role","switch"); btn.setAttribute("aria-label",item.label); btn.setAttribute("aria-checked",String(!!state.toggles[item.id])); btn.innerHTML="<span></span>";
    card.append(ic,text,btn); document.getElementById(hostId).append(card);
  }
  function buildLists(){securityItems.forEach(function(x){makeSwitch(x,"securityList","shield");});matchItems.forEach(function(x){makeSwitch(x,"matchList","gamepad");});textureItems.forEach(function(x){makeSwitch(x,"textureList","image");});}
  function selectLabel(id,value){var el=document.querySelector('[data-select="'+id+'"]');if(!el)return value;var o=Array.from(el.options).find(function(x){return x.value===value;});return (o?o.textContent:value);}
  function selectedGroups(scope){var out=[];if(scope==="funciones"){Object.keys(state.selects).forEach(function(id){out.push({label:selectLabel(id,state.selects[id]),key:"select:"+id+":"+state.selects[id]});});}else{securityItems.concat(matchItems,textureItems).forEach(function(x){if(state.toggles[x.id])out.push({label:x.label,key:"toggle:"+x.id});});}return out;}
  function resolveFilePath(path){if(/^https:\/\//i.test(path))return path;if(/^(javascript:|data:|file:)/i.test(path))return "#";return(FILES.basePath||"assets/")+String(path||"").replace(/^\/+/,"");}
  function renderContent(scope){var host=document.getElementById("content-"+scope);host.replaceChildren();var groups=selectedGroups(scope);if(!groups.length){var e=document.createElement("div");e.className="empty";e.textContent="Activa una opción o selecciona tus preferencias para consultar el contenido asignado.";host.append(e);return;}
    groups.forEach(function(g){var section=document.createElement("div");section.className="group";var h=document.createElement("h4");h.textContent=g.label;section.append(h);var entries=Array.isArray(FILES[g.key])?FILES[g.key]:[];if(!entries.length){var m=document.createElement("div");m.className="empty";m.textContent="El contenido estará disponible próximamente.";section.append(m);}entries.forEach(function(f){if(!f||typeof f.path!=="string")return;var a=document.createElement("a");a.className="file-link";a.href=resolveFilePath(f.path);a.rel="noopener";if(f.name)a.download=f.name;var n=document.createElement("span");n.textContent=f.name||f.path;var z=document.createElement("small");z.textContent=f.size||"DESCARGAR";a.append(n,z);section.append(a);});host.append(section);});}
  function updateAvatar(){var a=document.getElementById("avatar");if(avatarData){a.innerHTML="";var img=document.createElement("img");img.src=avatarData;img.alt="Foto de perfil";a.append(img);}else a.textContent=state.name.trim().slice(0,2).toUpperCase()||"HS";}
  function render(){applyTheme();document.querySelectorAll("[data-select]").forEach(function(e){e.value=state.selects[e.dataset.select];});document.querySelectorAll("[data-toggle]").forEach(function(e){e.setAttribute("aria-checked",String(!!state.toggles[e.dataset.toggle]));});document.querySelectorAll("[data-pref]").forEach(function(e){e.setAttribute("aria-checked",String(!!state[e.dataset.pref]));});document.getElementById("nameInput").value=state.name;updateAvatar();renderContent("funciones");renderContent("partidas");document.querySelectorAll(".screen").forEach(function(s){s.classList.toggle("active",s.dataset.screen===state.tab);});document.querySelectorAll(".tab").forEach(function(t){var active=t.dataset.tab===state.tab;t.classList.toggle("active",active);t.setAttribute("aria-current",active?"page":"false");});}
  function detectDevice(){var ua=navigator.userAgent||"";var model=/iPad/.test(ua)?"iPad":/iPhone/.test(ua)?"iPhone":/Android/.test(ua)?"Dispositivo Android":"Dispositivo no identificado";var m=ua.match(/(?:iPhone|CPU) OS ([0-9_]+)/)||ua.match(/Android ([0-9.]+)/);var os=m?(m[1].replace(/_/g,".")):"No disponible";var browser=/CriOS/.test(ua)?"Chrome para iOS":/FxiOS/.test(ua)?"Firefox para iOS":/EdgiOS/.test(ua)?"Edge para iOS":/Safari/.test(ua)?"Safari":/Chrome/.test(ua)?"Chrome":/Firefox/.test(ua)?"Firefox":"Navegador web";document.getElementById("deviceModel").textContent=model;document.getElementById("deviceOs").textContent=os;document.getElementById("deviceScreen").textContent=innerWidth+" × "+innerHeight+" · escala "+(devicePixelRatio||1);document.getElementById("deviceBrowser").textContent=browser;
    var compatibility = document.getElementById("deviceCompatibility");
    if (compatibility) compatibility.textContent = ("localStorage" in window && "fetch" in window && "Promise" in window) ? "Compatible con funciones web básicas" : "Compatibilidad limitada";
  }
  function formatDate(v){var d=new Date(v);return Number.isNaN(d.getTime())?"—":d.toLocaleString("es-ES",{dateStyle:"medium",timeStyle:"short"});}
  function remainingTime(v){var ms=new Date(v).getTime()-Date.now();if(!Number.isFinite(ms)||ms<=0)return"Vencida";var d=Math.floor(ms/86400000),h=Math.floor(ms%86400000/3600000),m=Math.floor(ms%3600000/60000),s=Math.floor(ms%60000/1000);return d+" días "+String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")+":"+String(s).padStart(2,"0");}
  function updateLicenseUI(){var active=!!(verifiedLicense&&verifiedLicense.valid);document.getElementById("accountStatus").textContent=active?"ACTIVO":"INACTIVO";document.getElementById("accountMessage").textContent=active?(verifiedLicense.message||"Licencia verificada por el servidor."):"Inicia sesión con una licencia válida.";document.getElementById("statusSymbol").innerHTML=icon(active?"shield":"lock");document.getElementById("licenseStatusValue").textContent=active?"Verificada y activa":"Sin verificar";document.getElementById("activationValue").textContent=active&&verifiedLicense.activationDate?formatDate(verifiedLicense.activationDate):"—";document.getElementById("expiryValue").textContent=active?(verifiedLicense.expiresAt?formatDate(verifiedLicense.expiresAt):"Sin vencimiento informado"):"—";document.getElementById("remainingValue").textContent=active?(verifiedLicense.expiresAt?remainingTime(verifiedLicense.expiresAt):"No especificado"):"—";document.getElementById("licenseNote").textContent=active?"Licencia validada por el servidor.":"La información de tu licencia aparecerá aquí después de iniciar sesión correctamente."; }
  async function loginWithLicense(){var input=document.getElementById("loginKeyInput"),key=input.value.trim(),btn=document.getElementById("loginVerifyBtn"),msg=document.getElementById("loginMessage");if(!/^Hells-[a-z0-9]{5}-lic$/i.test(key)){msg.textContent="Formato incorrecto. Usa el formato Hells-xxxxx-lic.";input.focus();return;}if(!CONFIG.licenseApiUrl){msg.textContent="El sistema de licencias todavía no está conectado. Configura la API para habilitar el acceso.";toast("Falta configurar el servidor de licencias.");return;}btn.disabled=true;btn.textContent="VERIFICANDO…";msg.textContent="Comprobando tu licencia…";try{var r=await fetch(CONFIG.licenseApiUrl,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({key:key}),cache:"no-store"});if(!r.ok)throw new Error("HTTP "+r.status);var data=await r.json();if(data.valid===true){verifiedKey=key;verifiedLicense={valid:true,activationDate:data.activationDate||data.activatedAt||null,expiresAt:data.expiresAt||null,message:typeof data.message==="string"?data.message:"Licencia verificada por el servidor."};document.getElementById("licenseGate").hidden=true;document.getElementById("hellsApp").hidden=false;state.tab="funciones";save();render();updateLicenseUI();msg.textContent="Acceso autorizado.";toast("Sesión iniciada correctamente.");}else{verifiedKey="";verifiedLicense=null;msg.textContent=data.message||"La licencia no es válida, está vencida o fue revocada.";toast("No se pudo iniciar sesión.");}}catch(e){verifiedKey="";verifiedLicense=null;msg.textContent="No se pudo conectar con el servidor. Inténtalo de nuevo.";toast("Error al verificar la licencia.");}finally{btn.disabled=false;btn.textContent="INICIAR SESIÓN";updateLicenseUI();}}
  document.addEventListener("click",function(e){var tab=e.target.closest("[data-tab]");if(tab){state.tab=tab.dataset.tab;save();render();window.scrollTo({top:0,behavior:state.animations?"smooth":"auto"});return;}var tog=e.target.closest("[data-toggle]");if(tog){state.toggles[tog.dataset.toggle]=!state.toggles[tog.dataset.toggle];save();renderContent("partidas");tog.setAttribute("aria-checked",String(!!state.toggles[tog.dataset.toggle]));toast("Preferencia actualizada.");return;}var pref=e.target.closest("[data-pref]");if(pref){state[pref.dataset.pref]=!state[pref.dataset.pref];save();render();return;}var theme=e.target.closest("[data-theme]");if(theme){state.theme=theme.dataset.theme;save();applyTheme();return;}if(e.target.closest("#continueBtn")){Object.keys(state.selects).forEach(function(k){var s=document.querySelector('[data-select="'+k+'"]');if(s)state.selects[k]=s.value;});save();renderContent("funciones");document.getElementById("availableText").textContent="Preferencias aplicadas. Consulta el contenido asignado a continuación.";toast("Preferencias guardadas.");return;}if(e.target.closest("#loginVerifyBtn")){loginWithLicense();return;}if(e.target.closest("#storeBtn")){if(CONFIG.storeUrl)window.open(CONFIG.storeUrl,"_blank","noopener,noreferrer");else toast("La tienda oficial todavía no está configurada.");return;}if(e.target.closest("#resetBtn")){if(confirm("¿Restablecer las preferencias de este dispositivo?")){state=clone(defaults);save();render();toast("Preferencias restablecidas.");}}});
  var themeQuickButton = document.getElementById("themeQuick");
  if (themeQuickButton) {
    themeQuickButton.type = "button";
    themeQuickButton.addEventListener("click", function (e) {
      e.preventDefault();
      state.theme = state.theme === "dark" ? "light" : "dark";
      save();
      applyTheme();
    });
  }
  document.addEventListener("change",function(e){var s=e.target.closest("[data-select]");if(s){state.selects[s.dataset.select]=s.value;save();renderContent("funciones");}});
  document.addEventListener("input",function(e){if(e.target.id==="nameInput"){state.name=e.target.value.slice(0,24);save();updateAvatar();}});
  document.getElementById("avatarInput").addEventListener("change",function(e){var f=e.target.files&&e.target.files[0];if(!f)return;if(!f.type.startsWith("image/")){toast("Selecciona una imagen válida.");return;}var reader=new FileReader();reader.onload=function(){avatarData=reader.result;updateAvatar();};reader.readAsDataURL(f);});
  window.addEventListener("resize",detectDevice);buildLists();applyTheme();detectDevice();updateLicenseUI();document.getElementById("hellsApp").hidden=true;document.getElementById("loginKeyInput").addEventListener("keydown",function(e){if(e.key==="Enter")loginWithLicense();});window.setInterval(function(){if(verifiedLicense&&verifiedLicense.valid&&verifiedLicense.expiresAt)document.getElementById("remainingValue").textContent=remainingTime(verifiedLicense.expiresAt);},1000);
})();
