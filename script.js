// --- Usuarios ---
let users = JSON.parse(localStorage.getItem("users")) || [];
let votes = JSON.parse(localStorage.getItem("votes")) || [];
let candidatos = JSON.parse(localStorage.getItem("candidatos")) || [];

// --- LOGIN ---
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", e => {
    e.preventDefault();
    const identidad = document.getElementById("loginIdentidad").value;
    const password = document.getElementById("loginPassword").value;

    const user = users.find(u => u.identidad === identidad && u.password === password);
    if (user) {
      localStorage.setItem("usuarioActivo", JSON.stringify(user));
      if (user.rol === "admin") window.location.href = "admin.html";
      else window.location.href = "votante.html";
    } else alert("Credenciales incorrectas");
  });
}

// --- REGISTRO ---
const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", e => {
    e.preventDefault();
    const newUser = {
      nombre: document.getElementById("nombre").value,
      apellido: document.getElementById("apellido").value,
      correo: document.getElementById("correo").value,
      identidad: document.getElementById("identidad").value,
      departamento: document.getElementById("departamento").value,
      password: document.getElementById("password").value,
      rol: document.getElementById("rol").value
    };
    if (users.find(u => u.identidad === newUser.identidad)) {
      alert("Ya existe un usuario con esa identidad"); return;
    }
    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));
    alert("Registro exitoso");
    location.reload();
  });
}

// --- Mostrar formularios ---
document.getElementById("showRegister")?.addEventListener("click", () => {
  document.getElementById("loginContainer").classList.add("hidden");
  document.getElementById("registerContainer").classList.remove("hidden");
});
document.getElementById("showLogin")?.addEventListener("click", () => {
  location.reload();
});

// --- VOTANTE ---
if (window.location.pathname.includes("votante.html")) {
  const currentUser = JSON.parse(localStorage.getItem("usuarioActivo"));
  document.getElementById("nombreVotante").innerText = currentUser.nombre;

  if (candidatos.length === 0) {
    candidatos = [
      { nombre: "Nasry Asfura", tipo: "presidente", foto: "image.png", partido: "Partido Azul", descripcion: "Educación y salud para todos." },
      { nombre: "Rixi Moncada", tipo: "presidente", foto: "image2.png", partido: "Partido Verde", descripcion: "Seguridad y empleo digno." },
      { nombre: "Jorge Aldana", tipo: "alcalde", foto: "image4.png", partido: "Partido Rojo", descripcion: "Mejor transporte y parques." },
      { nombre: "Roberto Contreras", tipo: "alcalde", foto: "image5.png", partido: "Partido Amarillo", descripcion: "Infraestructura y servicios locales." }
    ];
    localStorage.setItem("candidatos", JSON.stringify(candidatos));
  }

  const mostrarCandidatos = () => {
    const presContainer = document.getElementById("presidentesContainer");
    const alcContainer = document.getElementById("alcaldesContainer");
    presContainer.innerHTML = "";
    alcContainer.innerHTML = "";
    candidatos.forEach((c, index) => {
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `<img src="${c.foto}"><p>${c.nombre}</p><button onclick="abrirModal(${index})">Ver más</button>`;
      if (c.tipo === "presidente") presContainer.appendChild(card);
      else alcContainer.appendChild(card);
    });
  };

  // --- Modal ---
  const modal = document.getElementById("modal");
  const modalImg = document.getElementById("modalImg");
  const modalNombre = document.getElementById("modalNombre");
  const modalPartido = document.getElementById("modalPartido");
  const modalDescripcion = document.getElementById("modalDescripcion");
  const voteButton = document.getElementById("voteButton");
  let candidatoSeleccionado = null;

  window.abrirModal = (index) => {
    candidatoSeleccionado = index;
    const c = candidatos[index];
    modalImg.src = c.foto;
    modalNombre.innerText = c.nombre;
    modalPartido.innerText = c.partido;
    modalDescripcion.innerText = c.descripcion;
    modal.style.display = "flex";
  };

  document.getElementById("modalClose").onclick = () => { modal.style.display = "none"; };

  voteButton.onclick = () => {
    const c = candidatos[candidatoSeleccionado];

    if (votes.find(v => v.identidad === currentUser.identidad && v.tipo === c.tipo)) {
      document.getElementById("votoMessage").innerText = `¡Ya has votado para ${c.tipo}!`;
      modal.style.display = "none";
      return;
    }

    votes.push({
      identidad: currentUser.identidad,
      nombre: currentUser.nombre,
      candidato: c.nombre,
      tipo: c.tipo
    });
    localStorage.setItem("votes", JSON.stringify(votes));
    document.getElementById("votoMessage").innerText = `¡Voto registrado para ${c.nombre} (${c.tipo})!`;
    modal.style.display = "none";
  };

  mostrarCandidatos();
}

// --- ADMIN ---
if (window.location.pathname.includes("admin.html")) {
  // --- Cargar candidatos si no hay ---
  if (candidatos.length === 0) {
    candidatos = [
      { nombre: "Nasry Asfura", tipo: "presidente", foto: "image.png", partido: "Partido Azul", descripcion: "Educación y salud para todos." },
      { nombre: "Rixi Moncada", tipo: "presidente", foto: "image2.png", partido: "Partido Verde", descripcion: "Seguridad y empleo digno." },
      { nombre: "Jorge Aldana", tipo: "alcalde", foto: "image4", partido: "Partido Rojo", descripcion: "Mejor transporte y parques." },
      { nombre: "Roberto Contreras", tipo: "alcalde", foto: "image5", partido: "Partido Amarillo", descripcion: "Infraestructura y servicios locales." }
    ];
    localStorage.setItem("candidatos", JSON.stringify(candidatos));
  }

  // --- Gráfica ---
  const ctx = document.getElementById("votosChart").getContext("2d");
  function actualizarGrafica() {
    const conteo = {};
    votes.forEach(v => { conteo[v.candidato] = (conteo[v.candidato] || 0) + 1; });
    const colors = Object.keys(conteo).map(() => `hsl(${Math.random() * 360},70%,50%)`);
    if (window.chart) window.chart.destroy();
    window.chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: Object.keys(conteo),
        datasets: [{ label: 'Votos', data: Object.values(conteo), backgroundColor: colors }]
      },
      options: {
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: context => `${context.label}: ${context.raw} votos` } }
        }
      }
    });
  }
  actualizarGrafica();

  // --- Tabla votantes ---
  function actualizarTablaVotantes() {
    const tbody = document.querySelector("#tablaVotantes tbody");
    tbody.innerHTML = "";
    votes.forEach(v => {
      const row = document.createElement("tr");
      row.innerHTML = `<td>${v.nombre}</td><td>${v.identidad}</td><td>${v.tipo}</td><td>${v.candidato}</td>`;
      tbody.appendChild(row);
    });
  }
  actualizarTablaVotantes();

  // --- Exportar Excel ---
  document.getElementById("exportExcel").addEventListener("click", () => {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.table_to_sheet(document.getElementById("tablaVotantes"));
    XLSX.utils.book_append_sheet(wb, ws, "Votantes");
    XLSX.writeFile(wb, "votantes.xlsx");
  });

  // --- Tabla candidatos ---
  function actualizarTablaCandidatos() {
    const tbody = document.querySelector("#tablaCandidatos tbody");
    tbody.innerHTML = "";
    candidatos.forEach((c, index) => {
      const row = document.createElement("tr");
      row.innerHTML = `<td>${c.nombre}</td><td>${c.tipo}</td><td>${c.partido}</td>
        <td>${c.descripcion}</td><td>${c.foto}</td>
        <td>
          <button class="edit" onclick="editarCandidato(${index})">Editar</button>
          <button class="delete" onclick="eliminarCandidato(${index})">Eliminar</button>
        </td>`;
      tbody.appendChild(row);
    });
  }
  actualizarTablaCandidatos();

  // --- Agregar candidato ---
  document.getElementById("addCandidato").onclick = () => {
    const nuevo = {
      nombre: document.getElementById("cNombre").value,
      tipo: document.getElementById("cTipo").value,
      partido: document.getElementById("cPartido").value,
      descripcion: document.getElementById("cDescripcion").value,
      foto: document.getElementById("cFoto").value
    };
    candidatos.push(nuevo);
    localStorage.setItem("candidatos", JSON.stringify(candidatos));
    actualizarTablaCandidatos();
    document.getElementById("cNombre").value = "";
    document.getElementById("cPartido").value = "";
    document.getElementById("cDescripcion").value = "";
    document.getElementById("cFoto").value = "";
    actualizarGrafica();
  };

  // --- Editar candidato ---
  window.editarCandidato = (index) => {
    const c = candidatos[index];
    const nombre = prompt("Nombre:", c.nombre); if (nombre) c.nombre = nombre;
    const tipo = prompt("Tipo (presidente/alcalde):", c.tipo); if (tipo) c.tipo = tipo;
    const partido = prompt("Partido:", c.partido); if (partido) c.partido = partido;
    const desc = prompt("Descripción:", c.descripcion); if (desc) c.descripcion = desc;
    const foto = prompt("URL Foto:", c.foto); if (foto) c.foto = foto;
    localStorage.setItem("candidatos", JSON.stringify(candidatos));
    actualizarTablaCandidatos();
    actualizarGrafica();
  };

  // --- Eliminar candidato ---
  window.eliminarCandidato = (index) => {
    if (confirm("¿Eliminar candidato?")) {
      candidatos.splice(index, 1);
      localStorage.setItem("candidatos", JSON.stringify(candidatos));
      actualizarTablaCandidatos();
      actualizarGrafica();
    }
  };
}
