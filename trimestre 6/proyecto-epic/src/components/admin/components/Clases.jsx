import React from 'react';
import { theme } from '../theme';

export default function Clases({ filteredClases, searchClase, setSearchClase, loading, openModal, handleEliminar }) {
  const formatDuracion = (dur) => {
    if (!dur) return '60 min';
    const soloNumeros = String(dur).replace(/\D/g, '');
    return soloNumeros ? `${soloNumeros} min` : dur;
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h2 style={{ margin: 0 }}>Gestión de Clases</h2>
          <p style={{ color: '#94a3b8', margin: '4px 0 0 0', fontSize: '13px' }}>
            {filteredClases.length} clases programadas
          </p>
        </div>
        <button
          onClick={() => openModal('CREATE_CLASE')}
          style={{ background: theme.primary, color: '#000', padding: '10px 20px', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          + NUEVA CLASE
        </button>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="Buscar por clase o instructor..."
          value={searchClase}
          onChange={(e) => setSearchClase(e.target.value)}
          style={{
            width: '100%',
            maxWidth: '400px',
            padding: '10px',
            background: theme.inputBg,
            color: theme.text,
            border: `1px solid ${theme.border}`,
            borderRadius: '5px',
            outline: 'none'
          }}
        />
      </div>

      {loading ? (
        <p style={{ color: theme.primary }}>Cargando clases...</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: `2px solid ${theme.border}`, color: '#cbd5e1', fontSize: '13px' }}>
                <th style={{ padding: '12px 8px' }}>CLASE</th>
                <th>INSTRUCTOR / ENTRENADOR</th>
                <th>DÍA Y HORA</th>
                <th>DURACIÓN</th>
                <th>OCUPACIÓN</th>
                <th>ACCIONES</th>
              </tr>
            </thead>
            <tbody>
              {filteredClases.length > 0 ? (
                filteredClases.map((c) => {
                  const cupoMax = Number(c.cupos || c.capacidad || 20);
                  const inscritos = Number(c.inscritos ?? 0);
                  const lleno = inscritos >= cupoMax;

                  return (
                    <tr key={c.id} style={{ borderBottom: `1px solid ${theme.border}` }}>
                      <td style={{ padding: '15px 8px', fontWeight: 'bold' }}>
                        {c.nombre || c.titulo || `Clase #${c.id}`}
                      </td>
                      <td style={{ color: '#cbd5e1' }}>
                        {c.instructor || c.entrenador || 'Por asignar'}
                      </td>
                      <td>
                        <span style={{ color: theme.primary, fontWeight: 'bold' }}>
                          {c.dia && c.hora ? `${c.dia} · ${c.hora}` : c.horario || 'Sin horario'}
                        </span>
                      </td>
                      <td style={{ color: '#cbd5e1' }}>{formatDuracion(c.duracion)}</td>
                      <td>
                        <span
                          style={{
                            background: lleno ? 'rgba(248, 113, 113, 0.15)' : 'rgba(74, 222, 128, 0.15)',
                            color: lleno ? '#f87171' : '#4ade80',
                            padding: '4px 10px',
                            borderRadius: '999px',
                            fontSize: '12px',
                            fontWeight: 'bold'
                          }}
                        >
                          {inscritos} / {cupoMax} inscritos
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <button
                            onClick={() => openModal('EDIT_CLASE', c)}
                            style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#38bdf8', padding: '4px' }}
                            title="Editar clase"
                          >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleEliminar(c.id, false)}
                            style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#f87171', padding: '4px' }}
                            title="Eliminar clase"
                          >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '24px', color: '#94a3b8' }}>
                    No se encontraron clases programadas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}