import React from 'react';
import { theme, inputStyle } from '../theme';

export default function ModalForm({
  modalConfig,
  formData,
  handleInputChange,
  handleSubmitModal,
  closeModal,
  entrenadores = []
}) {
  if (!modalConfig.isOpen) return null;

  const isMiembro = modalConfig.type.includes('MIEMBRO');
  const isCreate = modalConfig.type.includes('CREATE');

  const labelStyle = {
    display: 'block',
    fontSize: '12px',
    color: '#cbd5e1',
    marginBottom: '4px',
    marginTop: '10px',
    fontWeight: 'bold'
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000
      }}
    >
      <div
        style={{
          background: theme.surface,
          padding: '28px',
          borderRadius: '10px',
          width: '430px',
          maxWidth: '92vw',
          maxHeight: '90vh',
          overflowY: 'auto',
          border: `1px solid ${theme.border}`,
          boxShadow: '0 4px 20px rgba(0,0,0,0.6)'
        }}
      >
        <h2 style={{ marginTop: 0, color: theme.primary }}>
          {isCreate
            ? isMiembro
              ? 'Nuevo Miembro'
              : 'Nueva Clase'
            : isMiembro
            ? 'Editar Miembro'
            : 'Editar Clase'}
        </h2>

        <form onSubmit={handleSubmitModal}>
          {isMiembro ? (
            <>
              <label style={labelStyle}>Primer Nombre</label>
              <input style={inputStyle} name="primer_nombre" placeholder="Ej. Carlos" value={formData.primer_nombre || ''} onChange={handleInputChange} required />

              <label style={labelStyle}>Primer Apellido</label>
              <input style={inputStyle} name="primer_apellido" placeholder="Ej. Gómez" value={formData.primer_apellido || ''} onChange={handleInputChange} required />

              <label style={labelStyle}>Número de Documento</label>
              <input style={inputStyle} name="num_doc" placeholder="Ej. 1020304050" value={formData.num_doc || ''} onChange={handleInputChange} required />

              <div style={{ display: 'flex', gap: '10px' }}>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>Rol</label>
                  <select style={inputStyle} name="rol" value={formData.rol || 'Cliente'} onChange={handleInputChange} required>
                    <option value="Cliente">Cliente</option>
                    <option value="Entrenador">Entrenador</option>
                    <option value="Administrador">Administrador</option>
                  </select>
                </div>

                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>Estado</label>
                  <select style={inputStyle} name="estado_cuenta" value={formData.estado_cuenta || 'Activo'} onChange={handleInputChange} required>
                    <option value="Activo">Activo</option>
                    <option value="Inactivo">Inactivo</option>
                  </select>
                </div>
              </div>

              <label style={labelStyle}>Correo Electrónico</label>
              <input style={inputStyle} name="correo" type="email" placeholder="usuario@gymzone.com" value={formData.correo || ''} onChange={handleInputChange} required />

              <label style={labelStyle}>Contraseña {isCreate ? '' : '(dejar en blanco para no cambiar)'}</label>
              <input style={inputStyle} name="password" type="password" placeholder="••••••••" value={formData.password || ''} onChange={handleInputChange} required={isCreate} />
            </>
          ) : (
            <>
              <label style={labelStyle}>Nombre de la Clase</label>
              <input style={inputStyle} name="nombre" placeholder="Ej. CrossFit Funcional" value={formData.nombre || formData.titulo || ''} onChange={handleInputChange} required />

              <label style={labelStyle}>Instructor Asignado</label>
              <select
                style={inputStyle}
                name="instructor"
                value={formData.instructor || formData.entrenador || ''}
                onChange={handleInputChange}
                required
              >
                <option value="">-- Selecciona un entrenador --</option>
                {entrenadores.map((ent) => {
                  const nombreCompleto = `${ent.primer_nombre} ${ent.primer_apellido}`;
                  return (
                    <option key={ent.idusuario} value={nombreCompleto}>
                      {nombreCompleto}
                    </option>
                  );
                })}
                {/* Conservar instructor previo si ya existía y no está en la lista */}
                {formData.instructor &&
                  !entrenadores.some((e) => `${e.primer_nombre} ${e.primer_apellido}` === formData.instructor) && (
                    <option value={formData.instructor}>{formData.instructor}</option>
                  )}
              </select>

              <div style={{ display: 'flex', gap: '10px' }}>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>Día de la Semana</label>
                  <select style={inputStyle} name="dia" value={formData.dia || 'Lunes'} onChange={handleInputChange} required>
                    <option value="Lunes">Lunes</option>
                    <option value="Martes">Martes</option>
                    <option value="Miércoles">Miércoles</option>
                    <option value="Jueves">Jueves</option>
                    <option value="Viernes">Viernes</option>
                    <option value="Sábado">Sábado</option>
                    <option value="Domingo">Domingo</option>
                  </select>
                </div>

                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>Hora de Inicio</label>
                  <input style={inputStyle} name="hora" type="time" value={formData.hora || '08:00'} onChange={handleInputChange} required />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>Duración (minutos)</label>
                  <input
                    style={inputStyle}
                    name="duracion"
                    type="number"
                    min="15"
                    max="240"
                    step="5"
                    placeholder="60"
                    value={formData.duracion || ''}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>Cupos Máximos (1-50)</label>
                  <input
                    style={inputStyle}
                    name="cupos"
                    type="number"
                    min="1"
                    max="50"
                    placeholder="20"
                    value={formData.cupos || ''}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
            </>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px' }}>
            <button
              type="button"
              onClick={closeModal}
              style={{ padding: '10px 15px', background: 'transparent', color: '#cbd5e1', border: `1px solid ${theme.border}`, borderRadius: '5px', cursor: 'pointer' }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              style={{ padding: '10px 20px', background: theme.primary, color: '#000', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}
            >
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}