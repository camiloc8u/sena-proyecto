import React, { useState, useEffect } from 'react';
import { theme } from './theme';
import Resumen from './components/Resumen';
import Finanzas from './components/Finanzas';
import Miembros from './components/Miembros';
import Clases from './components/Clases';
import ModalForm from './components/ModalForm';

const API_MIEMBROS = 'http://localhost:3001/api/usuarios';
const API_CLASES = 'https://69dc3d4084f912a264037cde.mockapi.io/clases';

export default function NavbarAdmin({ setVista }) {
  const [activeTab, setActiveTab] = useState('RESUMEN');
  const [miembros, setMiembros] = useState([]);
  const [clases, setClases] = useState([]);
  const [loading, setLoading] = useState(false);

  // Filtros Miembros
  const [searchMiembro, setSearchMiembro] = useState('');
  const [filterRol, setFilterRol] = useState('TODOS');
  const [filterEstado, setFilterEstado] = useState('TODOS');

  // Filtros Clases
  const [searchClase, setSearchClase] = useState('');

  // Finanzas configurables
  const [precioMensualidad, setPrecioMensualidad] = useState(() => {
    const saved = localStorage.getItem('gymzone_mensualidad');
    return saved ? Number(saved) : 50000;
  });

  const [movimientosExtra, setMovimientosExtra] = useState(() => {
    const saved = localStorage.getItem('gymzone_movimientos');
    if (saved) return JSON.parse(saved);
    const hoy = new Date().toISOString().split('T')[0];
    return [
      {
        id: 'init-gasto-1',
        concepto: 'Mantenimiento de infraestructura y plataformas',
        categoria: 'Gasto',
        fecha: hoy,
        monto: 150000
      }
    ];
  });

  const [modalConfig, setModalConfig] = useState({ isOpen: false, type: '', data: null });
  const [formData, setFormData] = useState({});

  const tabs = ['RESUMEN', 'MIEMBROS', 'CLASES', 'FINANZAS'];

  useEffect(() => {
    localStorage.setItem('gymzone_mensualidad', String(precioMensualidad));
  }, [precioMensualidad]);

  useEffect(() => {
    localStorage.setItem('gymzone_movimientos', JSON.stringify(movimientosExtra));
  }, [movimientosExtra]);

  const fetchMiembros = async () => {
    setLoading(true);
    try {
      const response = await fetch(API_MIEMBROS);
      if (!response.ok) throw new Error(`Error del servidor: ${response.status}`);
      const data = await response.json();
      setMiembros(data);
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  const fetchClases = async () => {
    setLoading(true);
    try {
      const response = await fetch(API_CLASES);
      if (!response.ok) throw new Error(`Error del servidor: ${response.status}`);
      const data = await response.json();
      setClases(data);
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchMiembros();
    fetchClases();
  }, []);

  useEffect(() => {
    if (activeTab === 'MIEMBROS') fetchMiembros();
    else if (activeTab === 'CLASES') fetchClases();
  }, [activeTab]);

  // Extraer lista de entrenadores registrados para el selector de clases
  const entrenadores = miembros.filter(
    (m) => (m.rol || '').toLowerCase() === 'entrenador' && (m.estado_cuenta || 'Activo') === 'Activo'
  );

  const openModal = (type, data = null) => {
    setModalConfig({ isOpen: true, type, data });
    if (data) {
      const duracionNum = String(data.duracion || '').replace(/\D/g, '') || '60';
      const [diaParsed, horaParsed] = (data.horario || '').split(' ');
      setFormData({
        ...data,
        dia: data.dia || diaParsed || 'Lunes',
        hora: data.hora || (horaParsed && horaParsed.includes(':') ? horaParsed : '08:00'),
        duracion: duracionNum,
        cupos: data.cupos || data.capacidad || 20,
        inscritos: data.inscritos ?? 0
      });
    } else {
      if (type === 'CREATE_MIEMBRO') {
        setFormData({ rol: 'Cliente', estado_cuenta: 'Activo' });
      } else {
        setFormData({
          dia: 'Lunes',
          hora: '08:00',
          duracion: '60',
          cupos: 20,
          inscritos: 0,
          instructor: entrenadores[0] ? `${entrenadores[0].primer_nombre} ${entrenadores[0].primer_apellido}` : ''
        });
      }
    }
  };

  const closeModal = () => {
    setModalConfig({ isOpen: false, type: '', data: null });
    setFormData({});
  };

  const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmitModal = async (e) => {
    e.preventDefault();
    const { type, data } = modalConfig;
    const isMiembro = type.includes('MIEMBRO');
    const url = isMiembro ? API_MIEMBROS : API_CLASES;
    const isCreate = type.includes('CREATE');
    const method = isCreate ? 'POST' : 'PUT';
    const finalUrl = method === 'PUT' ? `${url}/${isMiembro ? data.idusuario : data.id}` : url;

    let payload = { ...formData };

    if (!isMiembro) {
      const cuposNum = Number(payload.cupos);
      const duracionNum = Number(payload.duracion);
      if (cuposNum < 1 || cuposNum > 50) {
        alert('El cupo máximo debe estar entre 1 y 50 personas.');
        return;
      }
      if (duracionNum < 15 || duracionNum > 240) {
        alert('La duración debe estar entre 15 y 240 minutos.');
        return;
      }
      payload = {
        ...payload,
        horario: `${payload.dia} ${payload.hora}`,
        duracion: `${duracionNum} min`,
        cupos: cuposNum,
        capacidad: cuposNum,
        inscritos: Number(payload.inscritos || 0)
      };
    }

    try {
      const response = await fetch(finalUrl, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error(`Error al guardar: ${response.status}`);
      closeModal();
      if (isMiembro) fetchMiembros();
      else fetchClases();
    } catch (error) {
      console.error(error);
    }
  };

  const handleToggleEstado = async (miembro) => {
    const nuevoEstado = (miembro.estado_cuenta || 'Activo') === 'Activo' ? 'Inactivo' : 'Activo';
    const accion = nuevoEstado === 'Inactivo' ? 'desactivar' : 'activar';
    if (!window.confirm(`¿Deseas ${accion} la cuenta de ${miembro.primer_nombre} ${miembro.primer_apellido}?`)) return;

    try {
      const response = await fetch(`${API_MIEMBROS}/${miembro.idusuario}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...miembro, estado_cuenta: nuevoEstado })
      });
      if (!response.ok) throw new Error(`Error al actualizar estado: ${response.status}`);
      fetchMiembros();
    } catch (error) {
      console.error(error);
    }
  };

  const handleEliminarClase = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar esta clase?')) return;
    try {
      await fetch(`${API_CLASES}/${id}`, { method: 'DELETE' });
      fetchClases();
    } catch (error) {
      console.error(error);
    }
  };

  const cerrarSesion = () => {
    sessionStorage.removeItem('usuario');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('token_time');
    if (typeof setVista === 'function') setVista('home');
    window.location.href = '/';
  };

  // Filtros de búsqueda
  const filteredMiembros = miembros.filter((m) => {
    const fullName = `${m.primer_nombre || ''} ${m.primer_apellido || ''}`.toLowerCase();
    const email = (m.correo || '').toLowerCase();
    const doc = String(m.num_doc || '').toLowerCase();
    const term = searchMiembro.toLowerCase();

    const matchesSearch = fullName.includes(term) || email.includes(term) || doc.includes(term);
    const matchesRol = filterRol === 'TODOS' || (m.rol || '').toLowerCase() === filterRol.toLowerCase();
    const estadoActual = m.estado_cuenta || 'Activo';
    const matchesEstado = filterEstado === 'TODOS' || estadoActual.toLowerCase() === filterEstado.toLowerCase();

    return matchesSearch && matchesRol && matchesEstado;
  });

  const filteredClases = clases.filter((c) => {
    const nombreClase = (c.nombre || c.titulo || '').toLowerCase();
    const instructorClase = (c.instructor || c.entrenador || '').toLowerCase();
    const term = searchClase.toLowerCase();
    return nombreClase.includes(term) || instructorClase.includes(term);
  });

  // Cálculos de finanzas (Solo rol Cliente + estado Activo)
  const clientesActivos = miembros.filter(
    (m) => (m.rol || '').toLowerCase() === 'cliente' && (m.estado_cuenta || 'Activo') === 'Activo'
  );
  const clientesInactivos = miembros.filter(
    (m) => (m.rol || '').toLowerCase() === 'cliente' && m.estado_cuenta === 'Inactivo'
  );

  const ingresosMembresias = clientesActivos.length * precioMensualidad;
  const ingresosExtras = movimientosExtra
    .filter((mov) => mov.categoria === 'Ingreso')
    .reduce((acc, mov) => acc + Number(mov.monto || 0), 0);
  const gastosTotales = movimientosExtra
    .filter((mov) => mov.categoria === 'Gasto')
    .reduce((acc, mov) => acc + Number(mov.monto || 0), 0);

  const ingresosTotales = ingresosMembresias + ingresosExtras;
  const balanceNeto = ingresosTotales - gastosTotales;

  const agregarMovimiento = (nuevoMov) => {
    setMovimientosExtra((prev) => [{ id: `mov-${Date.now()}`, ...nuevoMov }, ...prev]);
  };

  const eliminarMovimiento = (id) => {
    if (!window.confirm('¿Eliminar este movimiento financiero?')) return;
    setMovimientosExtra((prev) => prev.filter((m) => m.id !== id));
  };

  return (
    <div style={{ backgroundColor: theme.bg, color: theme.text, minHeight: '100vh', padding: '30px', fontFamily: 'Arial, sans-serif' }}>
      {/* Encabezado con Cerrar Sesión arriba a la derecha */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '25px', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h1 style={{ color: theme.primary, margin: '0 0 5px 0' }}>ADMINISTRACIÓN</h1>
          <p style={{ color: '#94a3b8', margin: 0 }}>Gestión del gimnasio GYMZONE</p>
        </div>

        <button
          onClick={cerrarSesion}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: 'transparent',
            border: '1px solid #ef4444',
            color: '#f87171',
            padding: '8px 16px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 'bold',
            fontSize: '13px'
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          Cerrar sesión
        </button>
      </div>

      {/* Pestañas de navegación */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '25px', borderBottom: `1px solid ${theme.border}`, paddingBottom: '12px', flexWrap: 'wrap' }}>
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              background: activeTab === tab ? theme.primary : 'transparent',
              color: activeTab === tab ? '#000' : theme.text,
              border: activeTab === tab ? 'none' : `1px solid ${theme.border}`,
              padding: '10px 20px',
              cursor: 'pointer',
              borderRadius: '5px',
              fontWeight: 'bold'
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Contenedor Principal */}
      <div style={{ background: theme.surface, padding: '24px', borderRadius: '8px', border: `1px solid ${theme.border}` }}>
        {activeTab === 'RESUMEN' && (
          <Resumen
            miembros={miembros}
            clientesActivosCount={clientesActivos.length}
            clientesInactivosCount={clientesInactivos.length}
            entrenadoresCount={entrenadores.length}
            clases={clases}
            balanceNeto={balanceNeto}
            ingresosMembresias={ingresosMembresias}
            movimientosExtra={movimientosExtra}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'MIEMBROS' && (
          <Miembros
            filteredMiembros={filteredMiembros}
            searchMiembro={searchMiembro}
            setSearchMiembro={setSearchMiembro}
            filterRol={filterRol}
            setFilterRol={setFilterRol}
            filterEstado={filterEstado}
            setFilterEstado={setFilterEstado}
            loading={loading}
            openModal={openModal}
            handleToggleEstado={handleToggleEstado}
          />
        )}

        {activeTab === 'CLASES' && (
          <Clases
            filteredClases={filteredClases}
            searchClase={searchClase}
            setSearchClase={setSearchClase}
            loading={loading}
            openModal={openModal}
            handleEliminar={handleEliminarClase}
          />
        )}

        {activeTab === 'FINANZAS' && (
          <Finanzas
            ingresosMembresias={ingresosMembresias}
            ingresosTotales={ingresosTotales}
            gastos={gastosTotales}
            balance={balanceNeto}
            clientesActivos={clientesActivos.length}
            precioMensualidad={precioMensualidad}
            setPrecioMensualidad={setPrecioMensualidad}
            movimientosExtra={movimientosExtra}
            agregarMovimiento={agregarMovimiento}
            eliminarMovimiento={eliminarMovimiento}
          />
        )}
      </div>

      <ModalForm
        modalConfig={modalConfig}
        formData={formData}
        handleInputChange={handleInputChange}
        handleSubmitModal={handleSubmitModal}
        closeModal={closeModal}
        entrenadores={entrenadores}
      />
    </div>
  );
}