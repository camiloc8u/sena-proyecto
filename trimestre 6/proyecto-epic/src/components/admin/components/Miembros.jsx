import React, { useState, useEffect } from 'react';
import { theme } from '../theme';

export default function Miembros({
  filteredMiembros,
  searchMiembro,
  setSearchMiembro,
  filterRol,
  setFilterRol,
  filterEstado,
  setFilterEstado,
  loading,
  openModal,
  handleToggleEstado
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchMiembro, filterRol, filterEstado]);

  const totalPages = Math.max(1, Math.ceil(filteredMiembros.length / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedMiembros = filteredMiembros.slice(startIndex, startIndex + itemsPerPage);

  const getRolBadgeStyle = (rol) => {
    const r = (rol || '').toLowerCase();
    if (r === 'administrador') {
      return { background: 'rgba(168, 85, 247, 0.15)', color: '#c084fc', border: '1px solid rgba(168, 85, 247, 0.4)' };
    }
    if (r === 'entrenador') {
      return { background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', border: '1px solid rgba(56, 189, 248, 0.4)' };
    }
    return { background: 'rgba(148, 163, 184, 0.15)', color: '#cbd5e1', border: '1px solid rgba(148, 163, 184, 0.35)' };
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h2 style={{ margin: 0 }}>Gestión de Miembros</h2>
          <p style={{ color: '#94a3b8', margin: '4px 0 0 0', fontSize: '13px' }}>
            Mostrando {filteredMiembros.length} registros
          </p>
        </div>
        <button
          onClick={() => openModal('CREATE_MIEMBRO')}
          style={{ background: theme.primary, color: '#000', padding: '10px 20px', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          + NUEVO MIEMBRO
        </button>
      </div>

      {/* Barra de búsqueda y filtros */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="Buscar por nombre, correo o documento..."
          value={searchMiembro}
          onChange={(e) => setSearchMiembro(e.target.value)}
          style={{
            flex: 1,
            minWidth: '240px',
            maxWidth: '380px',
            padding: '10px',
            background: theme.inputBg,
            color: theme.text,
            border: `1px solid ${theme.border}`,
            borderRadius: '5px',
            outline: 'none'
          }}
        />

        <select
          value={filterRol}
          onChange={(e) => setFilterRol(e.target.value)}
          style={{ padding: '10px', background: theme.inputBg, color: theme.text, border: `1px solid ${theme.border}`, borderRadius: '5px' }}
        >
          <option value="TODOS">Todos los roles</option>
          <option value="Cliente">Cliente</option>
          <option value="Entrenador">Entrenador</option>
          <option value="Administrador">Administrador</option>
        </select>

        <select
          value={filterEstado}
          onChange={(e) => setFilterEstado(e.target.value)}
          style={{ padding: '10px', background: theme.inputBg, color: theme.text, border: `1px solid ${theme.border}`, borderRadius: '5px' }}
        >
          <option value="TODOS">Todos los estados</option>
          <option value="Activo">Activo</option>
          <option value="Inactivo">Inactivo</option>
        </select>
      </div>

      {loading ? (
        <p style={{ color: theme.primary }}>Cargando datos...</p>
      ) : (
        <>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${theme.border}`, color: '#cbd5e1', fontSize: '13px' }}>
                  <th style={{ padding: '12px 8px' }}>NOMBRE COMPLETO</th>
                  <th>DOCUMENTO</th>
                  <th>ROL</th>
                  <th>ESTADO</th>
                  <th>EMAIL</th>
                  <th>ACCIONES</th>
                </tr>
              </thead>
              <tbody>
                {paginatedMiembros.length > 0 ? (
                  paginatedMiembros.map((m) => {
                    const esActivo = (m.estado_cuenta || 'Activo') === 'Activo';
                    return (
                      <tr key={m.idusuario} style={{ borderBottom: `1px solid ${theme.border}` }}>
                        <td style={{ padding: '14px 8px', fontWeight: 'bold' }}>
                          {m.primer_nombre} {m.primer_apellido}
                        </td>
                        <td style={{ color: '#cbd5e1' }}>{m.num_doc || '—'}</td>
                        <td>
                          <span
                            style={{
                              ...getRolBadgeStyle(m.rol),
                              padding: '4px 10px',
                              borderRadius: '999px',
                              fontSize: '12px',
                              fontWeight: 'bold'
                            }}
                          >
                            {m.rol || 'Cliente'}
                          </span>
                        </td>
                        <td>
                          <span
                            style={{
                              background: esActivo ? 'rgba(74, 222, 128, 0.15)' : 'rgba(248, 113, 113, 0.15)',
                              color: esActivo ? '#4ade80' : '#f87171',
                              border: `1px solid ${esActivo ? 'rgba(74, 222, 128, 0.4)' : 'rgba(248, 113, 113, 0.4)'}`,
                              padding: '4px 10px',
                              borderRadius: '999px',
                              fontSize: '12px',
                              fontWeight: 'bold'
                            }}
                          >
                            {esActivo ? 'Activo' : 'Inactivo'}
                          </span>
                        </td>
                        <td style={{ color: '#cbd5e1' }}>{m.correo || 'Sin email'}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            {/* Editar */}
                            <button
                              onClick={() => openModal('EDIT_MIEMBRO', m)}
                              style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#38bdf8', padding: '4px' }}
                              title="Editar miembro"
                            >
                              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                              </svg>
                            </button>

                            {/* Activar / Desactivar */}
                            <button
                              onClick={() => handleToggleEstado(m)}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                                background: esActivo ? 'rgba(251, 191, 36, 0.12)' : 'rgba(74, 222, 128, 0.12)',
                                border: `1px solid ${esActivo ? 'rgba(251, 191, 36, 0.4)' : 'rgba(74, 222, 128, 0.4)'}`,
                                borderRadius: '5px',
                                cursor: 'pointer',
                                color: esActivo ? '#fbbf24' : '#4ade80',
                                padding: '4px 8px',
                                fontSize: '12px',
                                fontWeight: 'bold'
                              }}
                              title={esActivo ? 'Desactivar cuenta' : 'Activar cuenta'}
                            >
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
                                <line x1="12" y1="2" x2="12" y2="12" />
                              </svg>
                              {esActivo ? 'Desactivar' : 'Activar'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '24px', color: '#94a3b8' }}>
                      No se encontraron miembros con los filtros actuales.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Controles de Paginación */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', color: '#cbd5e1', fontSize: '14px' }}>
              <span>
                Página {currentPage} de {totalPages}
              </span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => p - 1)}
                  style={{
                    padding: '6px 12px',
                    background: theme.bg,
                    color: currentPage === 1 ? '#64748b' : theme.text,
                    border: `1px solid ${theme.border}`,
                    borderRadius: '4px',
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer'
                  }}
                >
                  Anterior
                </button>
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => p + 1)}
                  style={{
                    padding: '6px 12px',
                    background: theme.bg,
                    color: currentPage === totalPages ? '#64748b' : theme.text,
                    border: `1px solid ${theme.border}`,
                    borderRadius: '4px',
                    cursor: currentPage === totalPages ? 'not-allowed' : 'pointer'
                  }}
                >
                  Siguiente
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}