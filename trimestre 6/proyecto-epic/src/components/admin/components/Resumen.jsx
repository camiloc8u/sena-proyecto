import React from 'react';
import { theme } from '../theme';

export default function Resumen({
  miembros,
  clientesActivosCount,
  clientesInactivosCount,
  entrenadoresCount,
  clases,
  balanceNeto,
  ingresosMembresias,
  movimientosExtra,
  setActiveTab
}) {
  const diasSemana = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const hoyNombre = diasSemana[new Date().getDay()];

  const clasesHoy = clases.filter((c) => {
    const horario = (c.horario || c.dia || '').toLowerCase();
    return horario.includes(hoyNombre.toLowerCase());
  });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h2 style={{ margin: 0 }}>Resumen General</h2>
          <p style={{ color: '#94a3b8', margin: '4px 0 0 0', fontSize: '14px' }}>
            Vista rápida del estado operativo y financiero de GYMZONE
          </p>
        </div>
      </div>

      {/* Tarjetas KPI con SVG */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <div style={{ padding: '20px', background: theme.bg, borderRadius: '8px', border: `1px solid ${theme.border}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#94a3b8', fontSize: '14px' }}>
            <span>Clientes Activos</span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={theme.primary} strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <h3 style={{ fontSize: '28px', margin: '10px 0 4px 0' }}>{clientesActivosCount}</h3>
          <span style={{ fontSize: '12px', color: '#94a3b8' }}>
            {clientesInactivosCount} inactivos · {miembros.length} usuarios totales
          </span>
        </div>

        <div style={{ padding: '20px', background: theme.bg, borderRadius: '8px', border: `1px solid ${theme.border}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#94a3b8', fontSize: '14px' }}>
            <span>Clases Ofertadas</span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={theme.primary} strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </div>
          <h3 style={{ fontSize: '28px', margin: '10px 0 4px 0', color: theme.primary }}>{clases.length}</h3>
          <span style={{ fontSize: '12px', color: '#94a3b8' }}>
            {entrenadoresCount} entrenadores activos disponibles
          </span>
        </div>

        <div style={{ padding: '20px', background: theme.bg, borderRadius: '8px', border: `1px solid ${theme.border}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#94a3b8', fontSize: '14px' }}>
            <span>Balance Mensual Est.</span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={balanceNeto >= 0 ? '#4ade80' : '#f87171'} strokeWidth="2">
              <line x1="12" y1="1" x2="12" y2="23" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </div>
          <h3 style={{ fontSize: '28px', margin: '10px 0 4px 0', color: balanceNeto >= 0 ? '#4ade80' : '#f87171' }}>
            ${balanceNeto.toLocaleString()}
          </h3>
          <span style={{ fontSize: '12px', color: '#94a3b8' }}>
            ${ingresosMembresias.toLocaleString()} por mensualidades de clientes
          </span>
        </div>
      </div>

      {/* Sección inferior: Clases de hoy + Últimos movimientos */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        {/* Clases programadas hoy */}
        <div style={{ background: theme.bg, padding: '20px', borderRadius: '8px', border: `1px solid ${theme.border}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h3 style={{ margin: 0, fontSize: '16px' }}>Clases de Hoy ({hoyNombre})</h3>
            <button
              onClick={() => setActiveTab('CLASES')}
              style={{ background: 'transparent', border: 'none', color: theme.primary, cursor: 'pointer', fontSize: '13px' }}
            >
              Ver todas →
            </button>
          </div>

          {clasesHoy.length > 0 ? (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {clasesHoy.map((c) => (
                <li
                  key={c.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '10px 0',
                    borderBottom: `1px solid ${theme.border}`
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 'bold' }}>{c.nombre || c.titulo}</div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>Instructor: {c.instructor || 'Por asignar'}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ color: theme.primary, fontWeight: 'bold', fontSize: '13px' }}>{c.horario}</span>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>{c.cupos || c.capacidad || 0} cupos</div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ color: '#94a3b8', fontSize: '14px', margin: '10px 0' }}>
              No hay clases programadas específicamente para hoy ({hoyNombre}).
            </p>
          )}
        </div>

        {/* Últimos movimientos financieros */}
        <div style={{ background: theme.bg, padding: '20px', borderRadius: '8px', border: `1px solid ${theme.border}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h3 style={{ margin: 0, fontSize: '16px' }}>Actividad Financiera Reciente</h3>
            <button
              onClick={() => setActiveTab('FINANZAS')}
              style={{ background: 'transparent', border: 'none', color: theme.primary, cursor: 'pointer', fontSize: '13px' }}
            >
              Ir a finanzas →
            </button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: `1px solid ${theme.border}` }}>
            <div>
              <div style={{ fontWeight: 'bold', fontSize: '14px' }}>Mensualidades Clientes Activos</div>
              <div style={{ fontSize: '12px', color: '#94a3b8' }}>{clientesActivosCount} clientes activos</div>
            </div>
            <span style={{ color: '#4ade80', fontWeight: 'bold' }}>+${ingresosMembresias.toLocaleString()}</span>
          </div>

          {movimientosExtra.slice(0, 3).map((mov) => (
            <div
              key={mov.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '10px 0',
                borderBottom: `1px solid ${theme.border}`
              }}
            >
              <div>
                <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{mov.concepto}</div>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>{mov.fecha}</div>
              </div>
              <span style={{ color: mov.categoria === 'Ingreso' ? '#4ade80' : '#f87171', fontWeight: 'bold' }}>
                {mov.categoria === 'Ingreso' ? '+' : '-'}${Number(mov.monto).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}