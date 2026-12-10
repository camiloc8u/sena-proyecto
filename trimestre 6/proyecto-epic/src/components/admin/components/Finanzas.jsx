import React, { useState } from 'react';
import { theme } from '../theme';

export default function Finanzas({
  ingresosMembresias,
  ingresosTotales,
  gastos,
  balance,
  clientesActivos,
  precioMensualidad,
  setPrecioMensualidad,
  movimientosExtra,
  agregarMovimiento,
  eliminarMovimiento
}) {
  const hoyISO = new Date().toISOString().split('T')[0];
  const mesActual = hoyISO.slice(0, 7); // YYYY-MM

  const [filtroMes, setFiltroMes] = useState(mesActual);
  const [concepto, setConcepto] = useState('');
  const [categoria, setCategoria] = useState('Gasto');
  const [monto, setMonto] = useState('');
  const [fecha, setFecha] = useState(hoyISO);

  const handleAgregar = (e) => {
    e.preventDefault();
    if (!concepto.trim() || Number(monto) <= 0) return;
    agregarMovimiento({
      concepto: concepto.trim(),
      categoria,
      monto: Number(monto),
      fecha
    });
    setConcepto('');
    setMonto('');
  };

  const movimientosFiltrados = movimientosExtra.filter((m) =>
    filtroMes ? (m.fecha || '').startsWith(filtroMes) : true
  );

  // Función para descargar todos los registros en un archivo compatible con Excel (.xls)
  const exportarExcel = () => {
    const escapeHtml = (str) =>
      String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    const filasMovimientos = movimientosFiltrados
      .map((mov) => {
        const signo = mov.categoria === 'Ingreso' ? '' : '-';
        const color = mov.categoria === 'Ingreso' ? '#16a34a' : '#dc2626';
        return `
          <tr>
            <td>${escapeHtml(mov.concepto)}</td>
            <td>${escapeHtml(mov.categoria)}</td>
            <td>${escapeHtml(mov.fecha)}</td>
            <td style="color:${color}; font-weight:bold;">${signo}${Number(mov.monto)}</td>
          </tr>
        `;
      })
      .join('');

    const htmlExcel = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:x="urn:schemas-microsoft-com:office:excel"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="UTF-8" />
        <style>
          table { border-collapse: collapse; width: 100%; font-family: Arial, sans-serif; }
          th { background-color: #1e293b; color: #ffffff; font-weight: bold; border: 1px solid #94a3b8; padding: 8px; text-align: left; }
          td { border: 1px solid #cbd5e1; padding: 8px; }
          .titulo { font-size: 16px; font-weight: bold; background-color: #f1f5f9; }
          .total { font-weight: bold; background-color: #f8fafc; }
        </style>
      </head>
      <body>
        <table>
          <tr>
            <td colspan="4" class="titulo">REPORTE FINANCIERO - GYMZONE (${filtroMes || 'HISTÓRICO COMPLETO'})</td>
          </tr>
          <tr><td colspan="4">Generado el: ${hoyISO}</td></tr>
          <tr><td colspan="4"></td></tr>
          <tr>
            <th>CONCEPTO / DESCRIPCIÓN</th>
            <th>CATEGORÍA</th>
            <th>FECHA</th>
            <th>MONTO (COP)</th>
          </tr>
          <tr>
            <td>Mensualidades de clientes activos (${clientesActivos} clientes x $${precioMensualidad.toLocaleString()})</td>
            <td>Ingreso</td>
            <td>${hoyISO}</td>
            <td style="color:#16a34a; font-weight:bold;">${ingresosMembresias}</td>
          </tr>
          ${filasMovimientos}
          <tr><td colspan="4"></td></tr>
          <tr class="total">
            <td colspan="3">TOTAL INGRESOS</td>
            <td style="color:#16a34a;">${ingresosTotales}</td>
          </tr>
          <tr class="total">
            <td colspan="3">TOTAL GASTOS</td>
            <td style="color:#dc2626;">-${gastos}</td>
          </tr>
          <tr class="total">
            <td colspan="3">UTILIDAD NETA</td>
            <td>${balance}</td>
          </tr>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob(['\uFEFF' + htmlExcel], {
      type: 'application/vnd.ms-excel;charset=utf-8;'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Finanzas_GYMZONE_${filtroMes || 'Completo'}.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h2 style={{ margin: 0 }}>Panel de Control Financiero</h2>
          <p style={{ color: '#94a3b8', marginTop: '4px' }}>
            Calculado exclusivamente sobre <strong>clientes activos</strong> y movimientos registrados.
          </p>
        </div>

        {/* Configuración del valor de mensualidad + Botón Exportar Excel */}
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ background: theme.bg, padding: '10px 14px', borderRadius: '6px', border: `1px solid ${theme.border}` }}>
            <label style={{ display: 'block', fontSize: '12px', color: '#cbd5e1', marginBottom: '4px' }}>
              Valor Mensualidad Base (COP)
            </label>
            <input
              type="number"
              min="0"
              step="1000"
              value={precioMensualidad}
              onChange={(e) => setPrecioMensualidad(Math.max(0, Number(e.target.value)))}
              style={{
                background: theme.inputBg,
                color: theme.primary,
                border: `1px solid ${theme.border}`,
                padding: '6px 10px',
                borderRadius: '4px',
                fontWeight: 'bold',
                width: '140px'
              }}
            />
          </div>

          <button
            type="button"
            onClick={exportarExcel}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: '#16a34a',
              color: '#fff',
              border: 'none',
              padding: '12px 16px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '13px',
              height: 'fit-content'
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Exportar a Excel
          </button>
        </div>
      </div>

      {/* Tarjetas de Resumen */}
      <div style={{ display: 'flex', gap: '20px', marginTop: '20px', marginBottom: '30px', flexWrap: 'wrap' }}>
        <div style={{ padding: '20px', background: '#1e293b', borderRadius: '6px', flex: 1, minWidth: '220px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#cbd5e1', fontSize: '14px' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2">
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
              <polyline points="17 6 23 6 23 12" />
            </svg>
            <span>Ingresos Totales</span>
          </div>
          <h3 style={{ fontSize: '28px', margin: '10px 0 4px 0', color: '#4ade80' }}>
            ${ingresosTotales.toLocaleString()}
          </h3>
          <span style={{ fontSize: '12px', color: '#94a3b8' }}>
            ${ingresosMembresias.toLocaleString()} ({clientesActivos} clientes activos × ${precioMensualidad.toLocaleString()})
          </span>
        </div>

        <div style={{ padding: '20px', background: '#311b1b', borderRadius: '6px', flex: 1, minWidth: '220px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fca5a5', fontSize: '14px' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2">
              <polyline points="23 18 13.5 8.5 8.5 13.5 1 6" />
              <polyline points="17 18 23 18 23 12" />
            </svg>
            <span>Gastos de Operación</span>
          </div>
          <h3 style={{ fontSize: '28px', margin: '10px 0 4px 0', color: '#f87171' }}>
            -${gastos.toLocaleString()}
          </h3>
          <span style={{ fontSize: '12px', color: '#fca5a5' }}>Servicios, mantenimiento y egresos</span>
        </div>

        <div style={{ padding: '20px', background: balance >= 0 ? '#1b3122' : '#3d1c1c', borderRadius: '6px', flex: 1, minWidth: '220px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#cbd5e1', fontSize: '14px' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={theme.primary} strokeWidth="2">
              <line x1="12" y1="1" x2="12" y2="23" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
            <span>Utilidad Neta</span>
          </div>
          <h3 style={{ fontSize: '28px', margin: '10px 0 4px 0', color: balance >= 0 ? theme.primary : '#f87171' }}>
            ${balance.toLocaleString()}
          </h3>
          <span style={{ fontSize: '12px', color: '#cbd5e1' }}>Rendimiento mensual libre</span>
        </div>
      </div>

      {/* Formulario rápido para registrar ingreso o gasto */}
      <form
        onSubmit={handleAgregar}
        style={{
          display: 'flex',
          gap: '10px',
          flexWrap: 'wrap',
          background: theme.bg,
          padding: '15px',
          borderRadius: '6px',
          border: `1px solid ${theme.border}`,
          marginBottom: '25px'
        }}
      >
        <input
          type="text"
          placeholder="Concepto (ej. Pago luz, Venta suplementos)"
          value={concepto}
          onChange={(e) => setConcepto(e.target.value)}
          required
          style={{ flex: 2, minWidth: '200px', padding: '10px', background: theme.inputBg, color: theme.text, border: `1px solid ${theme.border}`, borderRadius: '4px' }}
        />
        <select
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
          style={{ padding: '10px', background: theme.inputBg, color: theme.text, border: `1px solid ${theme.border}`, borderRadius: '4px' }}
        >
          <option value="Gasto">Gasto</option>
          <option value="Ingreso">Ingreso</option>
        </select>
        <input
          type="number"
          min="1"
          placeholder="Monto"
          value={monto}
          onChange={(e) => setMonto(e.target.value)}
          required
          style={{ width: '130px', padding: '10px', background: theme.inputBg, color: theme.text, border: `1px solid ${theme.border}`, borderRadius: '4px' }}
        />
        <input
          type="date"
          value={fecha}
          onChange={(e) => setFecha(e.target.value)}
          required
          style={{ padding: '10px', background: theme.inputBg, color: theme.text, border: `1px solid ${theme.border}`, borderRadius: '4px' }}
        />
        <button
          type="submit"
          style={{ background: theme.primary, color: '#000', fontWeight: 'bold', border: 'none', padding: '10px 18px', borderRadius: '4px', cursor: 'pointer' }}
        >
          + Registrar
        </button>
      </form>

      {/* Encabezado tabla + filtro por mes */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '10px' }}>
        <h3 style={{ margin: 0 }}>Movimientos Financieros</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <label style={{ fontSize: '13px', color: '#cbd5e1' }}>Filtrar mes:</label>
          <input
            type="month"
            value={filtroMes}
            onChange={(e) => setFiltroMes(e.target.value)}
            style={{ padding: '6px 10px', background: theme.inputBg, color: theme.text, border: `1px solid ${theme.border}`, borderRadius: '4px' }}
          />
          {filtroMes && (
            <button
              onClick={() => setFiltroMes('')}
              style={{ background: 'transparent', border: 'none', color: theme.primary, cursor: 'pointer', fontSize: '12px' }}
            >
              Ver todos
            </button>
          )}
        </div>
      </div>

      <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', marginTop: '10px' }}>
        <thead>
          <tr style={{ borderBottom: `2px solid ${theme.border}`, color: '#cbd5e1', fontSize: '13px' }}>
            <th style={{ padding: '12px 0' }}>CONCEPTO / DESCRIPCIÓN</th>
            <th>CATEGORÍA</th>
            <th>FECHA</th>
            <th style={{ textAlign: 'right' }}>MONTO</th>
            <th style={{ textAlign: 'center' }}>ACCIÓN</th>
          </tr>
        </thead>
        <tbody>
          <tr style={{ borderBottom: `1px solid ${theme.border}` }}>
            <td style={{ padding: '15px 0' }}>
              Mensualidades de clientes activos ({clientesActivos} × ${precioMensualidad.toLocaleString()})
            </td>
            <td style={{ color: '#4ade80', fontWeight: 'bold' }}>Ingreso</td>
            <td style={{ color: '#cbd5e1' }}>{hoyISO}</td>
            <td style={{ textAlign: 'right', color: '#4ade80', fontWeight: 'bold' }}>
              +${ingresosMembresias.toLocaleString()}
            </td>
            <td style={{ textAlign: 'center', color: '#94a3b8', fontSize: '12px' }}>Automático</td>
          </tr>

          {movimientosFiltrados.map((mov) => (
            <tr key={mov.id} style={{ borderBottom: `1px solid ${theme.border}` }}>
              <td style={{ padding: '15px 0' }}>{mov.concepto}</td>
              <td style={{ color: mov.categoria === 'Ingreso' ? '#4ade80' : '#f87171', fontWeight: 'bold' }}>
                {mov.categoria}
              </td>
              <td style={{ color: '#cbd5e1' }}>{mov.fecha}</td>
              <td
                style={{
                  textAlign: 'right',
                  color: mov.categoria === 'Ingreso' ? '#4ade80' : '#f87171',
                  fontWeight: 'bold'
                }}
              >
                {mov.categoria === 'Ingreso' ? '+' : '-'}${Number(mov.monto).toLocaleString()}
              </td>
              <td style={{ textAlign: 'center' }}>
                <button
                  onClick={() => eliminarMovimiento(mov.id)}
                  style={{ background: 'transparent', border: 'none', color: '#f87171', cursor: 'pointer' }}
                  title="Eliminar movimiento"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  </svg>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}