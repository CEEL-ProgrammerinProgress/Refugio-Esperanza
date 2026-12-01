'use strict';

/* =========================================================
   CLASE ANIMAL
   Cada mascota es un objeto de la clase Animal.
    la clase agrupa sus datos (propiedades) y su
   comportamiento (métodos) 
   —el método crearTarjeta() genera el HTML de su propia ficha.
========================================================= */
class Animal {
  constructor(id, nombre, tipo, raza, edad, descripcion, vacunado, esterilizado, emoji) {
    this.id = id;
    this.nombre = nombre;
    this.tipo = tipo; // 'perro', 'gato' u 'otro'
    this.raza = raza;
    this.edad = edad;
    this.descripcion = descripcion;
    this.vacunado = vacunado;
    this.esterilizado = esterilizado;
    this.emoji = emoji;
  }

  crearTarjeta() {
    // padStart convierte, por ejemplo, el número 4 en el texto "004"
    const idFicha = String(this.id).padStart(3, '0');

    return `
      <article class="tarjeta" data-tipo="${this.tipo}">
        <span class="tarjeta-id">Ficha N.º ${idFicha}</span>
        <div class="tarjeta-imagen">${this.emoji}</div>
        <div class="tarjeta-info">
          <h3>${this.nombre}</h3>
          <p class="tarjeta-raza">${this.raza} · ${this.edad}</p>
          <div class="badges">
            ${this.vacunado ? '<span class="badge">Vacunado</span>' : ''}
            ${this.esterilizado ? '<span class="badge">Esterilizado</span>' : ''}
          </div>
          <p class="tarjeta-desc">${this.descripcion}</p>
          <button class="btn btn-secundario btn-adoptar" data-id="${this.id}">Quiero adoptarlo</button>
        </div>
      </article>
    `;
  }
}

/* =========================================================
   "BASE DE DATOS" LOCAL
   En un proyecto con backend esta lista vendría de un servidor
   (con fetch, por ejemplo). Como es solo front end, la simulamos
   con un arreglo de objetos Animal aquí mismo.
========================================================= */
const listaMascotas = [
  new Animal(1, 'Rocky', 'perro', 'Labrador', '2 años', 'Juguetón y leal, le encanta correr y jugar con pelotas en el parque.', true, true, '🐕'),
  new Animal(2, 'Toby', 'perro', 'Beagle', '5 años', 'Tranquilo y cariñoso, perfecto para una familia con niños.', true, true, '🐕'),
  new Animal(3, 'Max', 'perro', 'Mestizo', '3 años', 'Muy activo, disfruta las caminatas largas y aprende rápido.', true, false, '🐕'),
  new Animal(4, 'Luna', 'gato', 'Siamés', '1 año', 'Curiosa y juguetona, se lleva bien con otros gatos.', true, true, '🐈'),
  new Animal(5, 'Michi', 'gato', 'Común europeo', '4 años', 'Independiente pero muy cariñosa una vez que confía en ti.', true, true, '🐈'),
  new Animal(6, 'Nina', 'gato', 'Persa', '2 años', 'Tranquila y le encanta dormir en lugares soleados.', true, false, '🐈'),
  new Animal(7, 'Coco', 'otro', 'Conejo', '1 año', 'Pequeño y dócil, necesita espacio para saltar y jugar.', true, false, '🐰'),
  new Animal(8, 'Kiwi', 'otro', 'Periquito', '8 meses', 'Muy sociable, canta todas las mañanas.', true, false, '🦜')
];

/* =========================================================
   RENDERIZADO DE FICHAS
========================================================= */
const contenedor = document.getElementById('grid-mascotas');

function renderizarMascotas(lista) {
  if (lista.length === 0) {
    contenedor.innerHTML = '<p class="sin-resultados">Por ahora no hay fichas en esta categoría — prueba con otro filtro.</p>';
    return;
  }
  // map() convierte cada Animal en su HTML, y join('') une todo en un solo string
  contenedor.innerHTML = lista.map(animal => animal.crearTarjeta()).join('');
}

renderizarMascotas(listaMascotas); // Mostramos todas las mascotas al cargar la página

/* =========================================================
   FILTRO POR TIPO DE MASCOTA
========================================================= */
const botonesFiltro = document.querySelectorAll('.filtro-btn');

botonesFiltro.forEach(boton => {
  boton.addEventListener('click', () => {
    // Quitamos "activo" de todos los botones y lo dejamos solo en el que se pulsó
    botonesFiltro.forEach(b => b.classList.remove('activo'));
    boton.classList.add('activo');

    const tipo = boton.dataset.filtro;
    const filtradas = tipo === 'todos'
      ? listaMascotas
      : listaMascotas.filter(animal => animal.tipo === tipo);

    renderizarMascotas(filtradas);
  });
});

/* =========================================================
   MODAL: abrir y cerrar
========================================================= */
const modalOverlay = document.getElementById('modalOverlay');
const modal = document.querySelector('.modal');
const modalInfo = document.getElementById('modalInfo');
const modalCerrar = document.getElementById('modalCerrar');
const formAdopcion = document.getElementById('formAdopcion');
const mensajeExito = document.getElementById('mensajeExito');

// Delegación de eventos: escuchamos los clics en el CONTENEDOR (que
// siempre existe) en vez de en cada botón "Quiero adoptarlo" por
// separado, porque esos botones se crean dinámicamente y no existían
// todavía cuando se cargó la página.
contenedor.addEventListener('click', (evento) => {
  if (evento.target.classList.contains('btn-adoptar')) {
    const id = Number(evento.target.dataset.id);
    const animal = listaMascotas.find(m => m.id === id);
    abrirModal(animal);
  }
});

function abrirModal(animal) {
  modalInfo.innerHTML = `
    <div class="modal-imagen">${animal.emoji}</div>
    <h2 id="modalNombre">${animal.nombre}</h2>
    <p>${animal.raza} · ${animal.edad}</p>
    <p>${animal.descripcion}</p>
  `;

  // Guardamos el id de la mascota en el propio formulario, para
  // saber a quién corresponde la solicitud cuando se envíe
  formAdopcion.dataset.idMascota = animal.id;
  formAdopcion.reset();
  mensajeExito.classList.remove('visible');
  mensajeExito.textContent = '';

  modalOverlay.classList.add('activo');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('sin-scroll');
}

function cerrarModal() {
  modalOverlay.classList.remove('activo');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('sin-scroll');
}

modalCerrar.addEventListener('click', cerrarModal);

// Cerrar al hacer clic en el fondo oscuro (pero no dentro del modal)
modalOverlay.addEventListener('click', (evento) => {
  if (evento.target === modalOverlay) cerrarModal();
});

// Cerrar con la tecla Escape
document.addEventListener('keydown', (evento) => {
  if (evento.key === 'Escape') cerrarModal();
});

/* =========================================================
   VALIDACIÓN DEL FORMULARIO DE ADOPCIÓN
   Como el proyecto es solo front end, aquí no se envía nada a
   un servidor: se valida en el navegador y se simula el envío.
   En un proyecto con backend, esto se reemplazaría por una
   petición fetch() a una API.
========================================================= */
formAdopcion.addEventListener('submit', (evento) => {
  evento.preventDefault(); // evita que la página se recargue

  let esValido = true;

  const nombre = document.getElementById('nombreAdoptante');
  const correo = document.getElementById('correoAdoptante');
  const telefono = document.getElementById('telefonoAdoptante');

  const errorNombre = document.getElementById('errorNombre');
  const errorCorreo = document.getElementById('errorCorreo');
  const errorTelefono = document.getElementById('errorTelefono');

  // Reiniciamos los mensajes de error en cada intento de envío
  errorNombre.textContent = '';
  errorCorreo.textContent = '';
  errorTelefono.textContent = '';

  if (nombre.value.trim().length < 3) {
    errorNombre.textContent = 'Escribe tu nombre completo.';
    esValido = false;
  }

  const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regexCorreo.test(correo.value.trim())) {
    errorCorreo.textContent = 'Ingresa un correo válido.';
    esValido = false;
  }

  const regexTelefono = /^[0-9\-\s]{7,15}$/;
  if (!regexTelefono.test(telefono.value.trim())) {
    errorTelefono.textContent = 'Ingresa un teléfono válido.';
    esValido = false;
  }

  if (!esValido) return; // si algo falló, no seguimos

  const idMascota = Number(formAdopcion.dataset.idMascota);
  const animalSeleccionado = listaMascotas.find(m => m.id === idMascota);

  mensajeExito.textContent = `¡Solicitud para adoptar a ${animalSeleccionado.nombre} enviada! Te contactaremos pronto. 🐾`;
  mensajeExito.classList.add('visible');

  setTimeout(cerrarModal, 2200); // cerramos el modal después de mostrar el mensaje
});

/* =========================================================
   MENÚ MÓVIL (hamburguesa)
========================================================= */
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

navToggle.addEventListener('click', () => {
  const abierto = navLinks.classList.toggle('activo');
  navToggle.setAttribute('aria-expanded', String(abierto));
});

// Al hacer clic en un enlace del menú móvil, lo cerramos
navLinks.querySelectorAll('a').forEach(enlace => {
  enlace.addEventListener('click', () => {
    navLinks.classList.remove('activo');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});

/* =========================================================
   AÑO ACTUAL EN EL PIE DE PÁGINA
========================================================= */
document.getElementById('anio').textContent = new Date().getFullYear();
