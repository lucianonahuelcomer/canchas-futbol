const PRECIO_HORA = 25000;
const HORARIOS = ["18:00", "19:00", "20:00", "21:00", "22:00", "23:00", "00:00", "01:00"];
const CLAVE_GUARDADO = "reservas-canchas-futbol";

const reservas = {};
Object.assign(reservas, cargarReservas());

const grilla = document.getElementById("grilla");
const horasOcupadas = document.getElementById("horas-ocupadas");
const horasLibres = document.getElementById("horas-libres");
const totalRecaudado = document.getElementById("total-recaudado");
const precioHora = document.getElementById("precio-hora");
const botonCerrar = document.getElementById("cerrar-dia");
const mensajeCierre = document.getElementById("mensaje-cierre");

function formatearPesos(monto) {
  return "$ " + monto.toLocaleString("es-AR");
}

function cargarReservas() {
  try {
    const guardado = localStorage.getItem(CLAVE_GUARDADO);
    if (!guardado) {
      return {};
    }

    const datos = JSON.parse(guardado);
    const limpio = {};

    HORARIOS.forEach(function (hora) {
      if (typeof datos[hora] === "string" && datos[hora].trim() !== "") {
        limpio[hora] = datos[hora];
      }
    });

    return limpio;
  } catch (error) {
    return {};
  }
}

function guardarReservas() {
  try {
    localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(reservas));
  } catch (error) {
    return;
  }
}

function reservar(hora) {
  const equipo = prompt("¿Cómo se llama el equipo que reserva las " + hora + "?");
  if (equipo === null) {
    return;
  }

  const nombre = equipo.trim();
  if (nombre === "") {
    return;
  }

  mensajeCierre.textContent = "";
  reservas[hora] = nombre;
  guardarReservas();
  dibujar();
}

function liberar(hora) {
  mensajeCierre.textContent = "";
  delete reservas[hora];
  guardarReservas();
  dibujar();
}

function cerrarDia() {
  const ocupadas = Object.keys(reservas).length;
  const total = ocupadas * PRECIO_HORA;

  if (ocupadas === 0) {
    mensajeCierre.textContent = "No hay reservas para cerrar.";
    return;
  }

  const confirmado = confirm(
    "¿Cerrar el día? Se liberan todas las reservas.\nTotal recaudado: " + formatearPesos(total)
  );

  if (!confirmado) {
    return;
  }

  HORARIOS.forEach(function (hora) {
    delete reservas[hora];
  });

  guardarReservas();
  dibujar();
  mensajeCierre.textContent = "Día cerrado. Total recaudado: " + formatearPesos(total);
}

function dibujar() {
  grilla.innerHTML = "";

  HORARIOS.forEach(function (hora) {
    const ocupada = Boolean(reservas[hora]);
    const tarjeta = document.createElement(ocupada ? "div" : "button");

    tarjeta.className = "tarjeta " + (ocupada ? "ocupada" : "libre");

    if (ocupada) {
      tarjeta.setAttribute("aria-label", "Horario " + hora + " ocupado por " + reservas[hora]);
    } else {
      tarjeta.type = "button";
      tarjeta.setAttribute("aria-label", "Reservar el horario " + hora);
      tarjeta.addEventListener("click", function () {
        reservar(hora);
      });
    }

    const horaTexto = document.createElement("span");
    horaTexto.className = "hora";
    horaTexto.textContent = hora;
    tarjeta.appendChild(horaTexto);

    const estado = document.createElement("span");
    estado.className = "estado";
    estado.textContent = ocupada ? "Ocupada" : "Libre";
    tarjeta.appendChild(estado);

    if (ocupada) {
      const equipo = document.createElement("span");
      equipo.className = "equipo";
      equipo.textContent = reservas[hora];
      tarjeta.appendChild(equipo);

      const boton = document.createElement("button");
      boton.type = "button";
      boton.className = "boton-liberar";
      boton.textContent = "Liberar";
      boton.addEventListener("click", function () {
        liberar(hora);
      });
      tarjeta.appendChild(boton);
    }

    grilla.appendChild(tarjeta);
  });

  const ocupadas = Object.keys(reservas).length;
  const libres = HORARIOS.length - ocupadas;

  horasOcupadas.textContent = ocupadas;
  horasLibres.textContent = libres;
  totalRecaudado.textContent = formatearPesos(ocupadas * PRECIO_HORA);
}

botonCerrar.addEventListener("click", cerrarDia);

precioHora.textContent = formatearPesos(PRECIO_HORA);
dibujar();
