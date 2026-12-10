// Utilidades compartidas por el módulo de administración

export const ROLES = ['Cliente', 'Entrenador', 'Administrador'];
export const ESTADOS = ['Activo', 'Inactivo'];

// Minúsculas y sin tildes: sirve para comparar y buscar sin errores
// ("Activo" = "activo" = "ACTIVO"; "Perez" encuentra "Pérez")
export const normalizar = (valor) =>
  String(valor ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();

// Un miembro sin estado cuenta como Activo (igual que antes)
export const esActivo = (miembro) => {
  const estado = normalizar(miembro?.estado_cuenta);
  return estado === '' || estado === 'activo';
};

export const esCliente = (miembro) => normalizar(miembro?.rol) === 'cliente';

// Formato de dinero que también maneja valores negativos: -$150,000
export const money = (n) => `${n < 0 ? '-' : ''}$${Math.abs(n).toLocaleString()}`;