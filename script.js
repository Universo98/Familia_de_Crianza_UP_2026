let preguntas = [];
let timeline = [];

/* =========================
   NORMALIZADOR DE TEXTO
========================= */
function normalizar(texto) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

/* =========================
   CARGA TXT (PREGUNTAS)
========================= */
fetch("familia_de_crianza.txt")
  .then(response => response.text())
  .then(texto => {

    const bloques = texto.split("==================================================");

    bloques.forEach(bloque => {

      const preguntaMatch = bloque.match(/PREGUNTA:\s*([\s\S]*?)RESPUESTA:/i);
      const respuestaMatch = bloque.match(/RESPUESTA:\s*([\s\S]*)/i);

      if (preguntaMatch && respuestaMatch) {

        preguntas.push({
          pregunta: normalizar(preguntaMatch[1]),
          respuesta: respuestaMatch[1].trim()
        });

      }

    });

    console.log("Preguntas cargadas:", preguntas.length);

  })
  .catch(error => console.error("Error leyendo TXT:", error));

/* =========================
   CARGA TIMELINE
========================= */
fetch("timeline.json")
  .then(response => response.json())
  .then(data => {
    timeline = data;
    console.log("Timeline cargado:", timeline.length);
  })
  .catch(error => console.error("Error cargando timeline:", error));

/* =========================
   BUSCADOR PRINCIPAL
========================= */
function buscarRespuesta() {

  let textoUsuario = normalizar(
    document.getElementById("pregunta").value
  );

  let chat = document.getElementById("chat");

  /* --- Línea de tiempo --- */
  if (
    textoUsuario.includes("linea de tiempo") ||
    textoUsuario.includes("timeline")
  ) {
    mostrarTimeline();
    return;
  }

  chat.innerHTML += `
    <div class="usuario">
      <strong>Tú:</strong> ${textoUsuario}
    </div>
  `;

  let respuesta = "No encontré una respuesta en mi base de conocimiento.";

  /* =========================
     BUSQUEDA INTELIGENTE
  ========================= */
  let mejorCoincidencia = null;
  let mejorScore = 0;

  for (let item of preguntas) {

    let score = 0;

    let palabrasUsuario = textoUsuario.split(" ");

    palabrasUsuario.forEach(palabra => {
      if (item.pregunta.includes(palabra)) {
        score++;
      }
    });

    if (score > mejorScore) {
      mejorScore = score;
      mejorCoincidencia = item;
    }

  }

  if (mejorCoincidencia && mejorScore > 0) {
    respuesta = mejorCoincidencia.respuesta;
  }

  chat.innerHTML += `
    <div class="bot">
      <strong>Bot:</strong> ${respuesta}
    </div>
  `;

  document.getElementById("pregunta").value = "";
  chat.scrollTop = chat.scrollHeight;
}

/* =========================
   TIMELINE
========================= */
function mostrarTimeline() {

  let chat = document.getElementById("chat");

  let html = `
    <div class="bot">
      <strong>Bot:</strong>
      <hr>
      <h3>Línea de Tiempo Jurisprudencial</h3>
  `;

  timeline.forEach(item => {

    html += `
      <div>
        <h4>${item.anio}</h4>
        <strong>${item.sentencia}</strong>
        <br>
        ${item.descripcion}
        <hr>
      </div>
    `;

  });

  html += `</div>`;

  chat.innerHTML += html;
  chat.scrollTop = chat.scrollHeight;
}