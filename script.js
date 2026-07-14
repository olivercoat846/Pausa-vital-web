const preguntas=[
"Me siento agotado al finalizar mi jornada laboral.",
"Tengo dificultades para concentrarme en mis tareas.",
"Me siento presionado por la cantidad de trabajo asignado.",
"Tengo dificultades para descansar o dormir adecuadamente.",
"Siento que mi trabajo afecta mi bienestar emocional."
];
const opciones=[["Nunca",1],["Rara vez",2],["Algunas veces",3],["Frecuentemente",4],["Siempre",5]];
const nombres={inicio:"Inicio",evaluacion:"Paso 1 · Evaluación",resultado:"Resultado de evaluación",estado:"Paso 2 · Estado emocional",tecnicas:"Paso 3 · Plan de bienestar",progreso:"Paso 4 · Mi progreso"};
let actual=0,respuestas=Array(5).fill(null),puntajeActual=null,nivelActual=null,animoActual=null,breathInterval=null;

document.getElementById("today").textContent=new Intl.DateTimeFormat("es-PE",{weekday:"long",day:"numeric",month:"long"}).format(new Date());
document.querySelectorAll("[data-page]").forEach(x=>x.addEventListener("click",e=>{e.preventDefault();mostrarPagina(x.dataset.page)}));
document.getElementById("menuBtn").onclick=()=>document.querySelector(".sidebar").classList.toggle("open");
document.querySelectorAll("#moods button").forEach(b=>b.onclick=()=>seleccionarAnimo(b.dataset.name,b.dataset.emoji,b));

function mostrarPagina(id){
 document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));
 document.getElementById(id).classList.add("active");
 document.querySelectorAll("nav button").forEach(b=>b.classList.remove("active"));
 const map={evaluacion:"navEval",resultado:"navEval",estado:"navMood",tecnicas:"navTech",progreso:"navProgress"};
 if(map[id])document.getElementById(map[id]).classList.add("active");
 document.getElementById("pageName").textContent=nombres[id]||"Pausa Vital";
 document.querySelector(".sidebar").classList.remove("open");
 if(id==="progreso")cargarProgreso();
 window.scrollTo({top:0,behavior:"smooth"});
}
function activarPaso(id){const b=document.getElementById(id);b.disabled=false;b.classList.add("completed")}
function iniciarEvaluacion(){
 actual=0;respuestas=Array(5).fill(null);puntajeActual=null;nivelActual=null;animoActual=null;
 document.getElementById("navEval").disabled=false;
 document.getElementById("navMood").disabled=true;document.getElementById("navTech").disabled=true;document.getElementById("navProgress").disabled=true;
 mostrarPagina("evaluacion");renderPregunta();
}
function renderPregunta(){
 document.getElementById("stepNumber").textContent=actual+1;
 document.getElementById("questionTag").textContent=`PREGUNTA ${String(actual+1).padStart(2,"0")}`;
 document.getElementById("questionText").textContent=preguntas[actual];
 document.getElementById("progressBar").style.width=`${(actual+1)*20}%`;
 document.getElementById("prevBtn").style.visibility=actual?"visible":"hidden";
 document.getElementById("answerHint").textContent=respuestas[actual]?"Respuesta seleccionada ✓":"Selecciona una opción";
 document.getElementById("options").innerHTML=opciones.map(([t,v])=>`<label class="option ${respuestas[actual]===v?"selected":""}"><input type="radio" name="respuesta" value="${v}" ${respuestas[actual]===v?"checked":""}><span>${t}</span></label>`).join("");
 document.querySelectorAll('input[name="respuesta"]').forEach(i=>i.onchange=e=>{respuestas[actual]=+e.target.value;renderPregunta()});
}
function siguiente(){
 if(respuestas[actual]===null){document.getElementById("answerHint").textContent="⚠ Selecciona una opción para continuar";return}
 if(actual<4){actual++;renderPregunta()}else calcularResultado();
}
function anterior(){if(actual>0){actual--;renderPregunta()}}
function nivelDe(p){return p<=8?"Bajo":p<=16?"Moderado":"Alto"}
function calcularResultado(){
 puntajeActual=respuestas.reduce((a,b)=>a+b,0);nivelActual=nivelDe(puntajeActual);
 mostrarResultado(puntajeActual);
}
function mostrarResultado(p){
 let nivel=nivelDe(p),desc,reco,pos;
 if(nivel==="Bajo"){desc="Tus respuestas sugieren una presencia baja de estrés laboral en este momento.";reco="El siguiente paso es registrar tu estado emocional para ajustar las recomendaciones.";pos=12}
 else if(nivel==="Moderado"){desc="Tus respuestas sugieren señales moderadas de estrés laboral. Algunas exigencias podrían estar generando cansancio, tensión o dificultades de concentración.";reco="Ahora indícanos cómo te sientes para recomendarte técnicas más adecuadas a tu situación.";pos=50}
 else{desc="Tus respuestas sugieren señales elevadas de estrés laboral que podrían estar afectando distintas áreas de tu bienestar.";reco="Continúa con el check-in emocional. Las recomendaciones serán de autocuidado y, si el malestar persiste, se sugerirá apoyo profesional.";pos=88}
 document.getElementById("scoreText").textContent=p;document.getElementById("levelTitle").textContent=`Estrés ${nivel.toLowerCase()}`;
 document.getElementById("resultBadge").textContent=`NIVEL ${nivel.toUpperCase()}`;
 document.getElementById("resultHeading").textContent=`Tu resultado se encuentra en el rango ${nivel.toLowerCase()}.`;
 document.getElementById("resultDescription").textContent=desc;
 document.getElementById("recommendation").innerHTML=`<b>Siguiente paso</b><br>${reco}`;
 mostrarPagina("resultado");setTimeout(()=>document.getElementById("meterDot").style.left=pos+"%",100);
}
function continuarAEstado(){activarPaso("navMood");mostrarPagina("estado")}
function seleccionarAnimo(nombre,emoji,btn){
 animoActual={nombre,emoji};
 document.querySelectorAll("#moods button").forEach(b=>b.classList.remove("selected"));btn.classList.add("selected");
 document.getElementById("moodMessage").innerHTML=`<span>${emoji}</span><div><b>Has indicado: ${nombre}</b><p>Usaremos este dato junto con tu nivel de estrés para preparar tu plan.</p></div>`;
 document.getElementById("moodContinue").disabled=false;
}
const catalogo={
 respiracion:{n:"Respiración cuadrada",t:"1–2 minutos",d:"Inhala 4 s, sostén 4 s, exhala 4 s y espera 4 s. Repite lentamente.",r:"Ayuda a crear una pausa breve ante tensión o sobrecarga."},
 pausa:{n:"Pausa física consciente",t:"3 minutos",d:"Suelta hombros, moviliza el cuello suavemente y camina unos pasos.",r:"Útil cuando aparece cansancio o agotamiento."},
 descarga:{n:"Descarga mental y prioridades",t:"5 minutos",d:"Anota pendientes y elige únicamente tres prioridades realistas para hoy.",r:"Recomendada ante presión y dificultad de concentración."},
 sensorial:{n:"Anclaje sensorial 3–2–1",t:"2 minutos",d:"Identifica 3 cosas que ves, 2 sonidos y 1 sensación corporal.",r:"Puede ayudarte a volver al presente cuando hay tensión."},
 descanso:{n:"Cierre de jornada",t:"10 minutos",d:"Define una hora de cierre, aleja tareas laborales y prepara una transición tranquila al descanso.",r:"Prioritaria cuando hay dificultades para descansar."},
 apoyo:{n:"Buscar apoyo y orientación",t:"Paso recomendado",d:"Habla con una persona de confianza y considera orientación profesional si el malestar persiste, empeora o afecta tu vida diaria.",r:"Importante ante estrés alto o un estado emocional bajo."}
};
function generarPlan(){
 if(!animoActual||puntajeActual===null)return;
 const elegidas=[];
 if(respuestas[0]>=4)elegidas.push("pausa");
 if(respuestas[1]>=4||respuestas[2]>=4)elegidas.push("descarga");
 if(respuestas[3]>=4)elegidas.push("descanso");
 if(respuestas[4]>=4)elegidas.push("sensorial");
 if(nivelActual==="Moderado")elegidas.unshift("respiracion");
 if(nivelActual==="Alto"){elegidas.unshift("respiracion");elegidas.push("apoyo")}
 if(["Cansado","Mal"].includes(animoActual.nombre)){elegidas.unshift("pausa");elegidas.push("apoyo")}
 if(["Neutral"].includes(animoActual.nombre))elegidas.push("sensorial");
 if(["Muy bien","Bien"].includes(animoActual.nombre)&&nivelActual==="Bajo"){elegidas.push("pausa","descarga")}
 const unicas=[...new Set(elegidas)].slice(0,4);
 document.getElementById("planTitle").textContent=`Plan para estrés ${nivelActual.toLowerCase()} + estado "${animoActual.nombre}"`;
 document.getElementById("planIntro").textContent=`Seleccionamos ${unicas.length} acciones según tus respuestas actuales.`;
 document.getElementById("personalPlan").innerHTML=unicas.map((k,i)=>{const x=catalogo[k];return `<article class="tech recommended"><span>0${i+1} · ${x.t.toUpperCase()}</span><h2>${x.n}</h2><p>${x.d}</p><span class="reason">${x.r}</span></article>`}).join("");
 activarPaso("navTech");mostrarPagina("tecnicas");
}
function finalizarRecorrido(){
 const fecha=new Date().toLocaleDateString("es-PE"),h=JSON.parse(localStorage.getItem("pv_historial")||"[]");
 h.unshift({puntaje:puntajeActual,nivel:nivelActual,animo:animoActual.nombre,emoji:animoActual.emoji,fecha});
 localStorage.setItem("pv_historial",JSON.stringify(h.slice(0,10)));
 localStorage.setItem("pv_animo",JSON.stringify({...animoActual,fecha}));
 activarPaso("navProgress");mostrarPagina("progreso");
}
function cargarProgreso(){
 const h=JSON.parse(localStorage.getItem("pv_historial")||"[]"),a=JSON.parse(localStorage.getItem("pv_animo")||"null");
 document.getElementById("testCount").textContent=h.length;
 document.getElementById("lastScore").textContent=h.length?`${h[0].puntaje}/25`:"—";
 document.getElementById("lastLevel").textContent=h.length?`Nivel ${h[0].nivel.toLowerCase()}`:"Sin evaluación";
 document.getElementById("lastMood").textContent=a?`${a.emoji} ${a.nombre}`:"—";
 document.getElementById("moodDate").textContent=a?a.fecha:"Sin registro";
 document.getElementById("history").innerHTML=h.length?h.map((x,i)=>`<div class="history-row"><span>Recorrido ${h.length-i} · ${x.emoji||""} ${x.animo||""}</span><b>${x.puntaje}/25 · ${x.nivel}</b><span>${x.fecha}</span></div>`).join(""):"<p style='color:#6e7589'>Completa el recorrido para guardar tu primer progreso.</p>";
}
function borrarDatos(){if(confirm("¿Deseas borrar todos los registros guardados en este navegador?")){localStorage.removeItem("pv_historial");localStorage.removeItem("pv_animo");cargarProgreso()}}
function iniciarRespiracion(){}
mostrarPagina("inicio");