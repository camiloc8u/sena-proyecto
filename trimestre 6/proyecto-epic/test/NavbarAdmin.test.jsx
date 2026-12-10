import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import NavbarAdmin from './NavbarAdmin';

// Mock de datos iniciales realistas de GYMZONE
const mockMiembros = [
  {
    idusuario: 1,
    primer_nombre: 'Carlos',
    primer_apellido: 'Gómez',
    num_doc: '10101010',
    rol: 'Cliente',
    estado_cuenta: 'Activo',
    correo: 'carlos@gymzone.com'
  },
  {
    idusuario: 2,
    primer_nombre: 'Laura',
    primer_apellido: 'Pérez',
    num_doc: '20202020',
    rol: 'Cliente',
    estado_cuenta: 'Activo',
    correo: 'laura@gymzone.com'
  },
  {
    idusuario: 3,
    primer_nombre: 'Andrés',
    primer_apellido: 'Ruiz',
    num_doc: '30303030',
    rol: 'Cliente',
    estado_cuenta: 'Inactivo',
    correo: 'andres@gymzone.com'
  },
  {
    idusuario: 4,
    primer_nombre: 'Sofía',
    primer_apellido: 'Martínez',
    num_doc: '40404040',
    rol: 'Entrenador',
    estado_cuenta: 'Activo',
    correo: 'sofia@gymzone.com'
  },
  {
    idusuario: 5,
    primer_nombre: 'Admin',
    primer_apellido: 'GYMZONE',
    num_doc: '50505050',
    rol: 'Administrador',
    estado_cuenta: 'Activo',
    correo: 'admin@gymzone.com'
  }
];

const mockClases = [
  {
    id: '101',
    nombre: 'CrossFit Funcional',
    instructor: 'Sofía Martínez',
    dia: 'Lunes',
    hora: '08:00',
    horario: 'Lunes 08:00',
    duracion: '60 min',
    cupos: 20,
    inscritos: 12
  }
];

describe('Panel de Administración GYMZONE - Pruebas Integrales', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();

    // Mock global de fetch según el endpoint
    global.fetch = jest.fn((url, options) => {
      if (url.includes('/api/usuarios')) {
        if (options?.method === 'PUT') {
          return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
        }
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockMiembros)
        });
      }

      if (url.includes('/clases')) {
        if (options?.method === 'POST' || options?.method === 'PUT' || options?.method === 'DELETE') {
          return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
        }
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockClases)
        });
      }

      return Promise.reject(new Error('URL no mockeada'));
    });

    // Mock de window.confirm y window.alert
    window.confirm = jest.fn(() => true);
    window.alert = jest.fn();

    // Mocks para la descarga del archivo Excel
    global.URL.createObjectURL = jest.fn(() => 'blob:http://localhost/excel-mock');
    global.URL.revokeObjectURL = jest.fn();
  });

  // =========================================================================
  // 1. LÓGICA FINANCIERA (Solo Clientes Activos)
  // =========================================================================
  test('Calcula ingresos contando únicamente usuarios con rol Cliente y estado Activo', async () => {
    render(<NavbarAdmin />);

    // Esperar a que carguen los datos de la API
    await waitFor(() => {
      expect(screen.getByText('Clientes Activos')).toBeInTheDocument();
    });

    // De 5 usuarios: 2 son Clientes Activos, 1 Cliente Inactivo, 1 Entrenador, 1 Admin.
    // 2 clientes activos * $50,000 = $100,000
    expect(screen.getByText('$100,000 por mensualidades de clientes')).toBeInTheDocument();

    // Navegar a FINANZAS
    fireEvent.click(screen.getByText('FINANZAS'));

    // Ingresos totales: $100,000 | Gastos iniciales: $150,000 | Utilidad neta: -$50,000
    expect(screen.getByText('$100,000')).toBeInTheDocument();
    expect(screen.getByText('-$150,000')).toBeInTheDocument();
    expect(screen.getByText('$-50,000')).toBeInTheDocument();
  });

  test('Permite registrar un movimiento manual y exportar reporte a Excel', async () => {
    render(<NavbarAdmin />);
    await waitFor(() => expect(screen.getByText('FINANZAS')).toBeInTheDocument());

    fireEvent.click(screen.getByText('FINANZAS'));

    // Llenar formulario de nuevo movimiento
    const inputConcepto = screen.getByPlaceholderText(/Concepto/i);
    const selectCategoria = screen.getByDisplayValue('Gasto');
    const inputMonto = screen.getByPlaceholderText('Monto');

    fireEvent.change(inputConcepto, { target: { value: 'Venta de proteínas' } });
    fireEvent.change(selectCategoria, { target: { value: 'Ingreso' } });
    fireEvent.change(inputMonto, { target: { value: '80000' } });

    fireEvent.click(screen.getByText('+ Registrar'));

    // Verificar que aparece en la tabla y actualiza ingresos ($100,000 + $80,000 = $180,000)
    expect(screen.getByText('Venta de proteínas')).toBeInTheDocument();
    expect(screen.getByText('$180,000')).toBeInTheDocument();

    // Probar botón Exportar a Excel
    const btnExcel = screen.getByText('Exportar a Excel');
    fireEvent.click(btnExcel);

    expect(global.URL.createObjectURL).toHaveBeenCalledTimes(1);
    expect(global.URL.revokeObjectURL).toHaveBeenCalledTimes(1);
  });

  // =========================================================================
  // 2. GESTIÓN DE MIEMBROS (Filtros, Desactivar y NO eliminar)
  // =========================================================================
  test('Filtra miembros por rol/estado, permite desactivar y no muestra botón de eliminar permanente', async () => {
    render(<NavbarAdmin />);
    await waitFor(() => expect(screen.getByText('MIEMBROS')).toBeInTheDocument());

    fireEvent.click(screen.getByText('MIEMBROS'));

    await waitFor(() => {
      expect(screen.getByText('Carlos Gómez')).toBeInTheDocument();
    });

    // Verificar que NO existe ningún botón para eliminar permanentemente
    expect(screen.queryByTitle(/Eliminar permanentemente/i)).not.toBeInTheDocument();

    // Filtrar por rol "Entrenador"
    const selectRol = screen.getByDisplayValue('Todos los roles');
    fireEvent.change(selectRol, { target: { value: 'Entrenador' } });

    expect(screen.getByText('Sofía Martínez')).toBeInTheDocument();
    expect(screen.queryByText('Carlos Gómez')).not.toBeInTheDocument();

    // Restaurar filtro y desactivar un usuario
    fireEvent.change(selectRol, { target: { value: 'TODOS' } });
    const botonesDesactivar = screen.getAllByText('Desactivar');
    fireEvent.click(botonesDesactivar[0]);

    expect(window.confirm).toHaveBeenCalled();
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3001/api/usuarios/1',
        expect.objectContaining({ method: 'PUT' })
      );
    });
  });

  // =========================================================================
  // 3. GESTIÓN DE CLASES Y VALIDACIONES DEL MODAL
  // =========================================================================
  test('Muestra ocupación (inscritos / cupos) y valida límites en el modal de nueva clase', async () => {
    render(<NavbarAdmin />);
    await waitFor(() => expect(screen.getByText('CLASES')).toBeInTheDocument());

    fireEvent.click(screen.getByText('CLASES'));

    await waitFor(() => {
      expect(screen.getByText('CrossFit Funcional')).toBeInTheDocument();
    });

    // Verifica el formato claro "12 / 20 inscritos"
    expect(screen.getByText('12 / 20 inscritos')).toBeInTheDocument();

    // Abrir modal de Nueva Clase
    fireEvent.click(screen.getByText('+ NUEVA CLASE'));

    // Verificar que el selector de instructor cargó a la entrenadora Sofía Martínez
    expect(screen.getByRole('option', { name: 'Sofía Martínez' })).toBeInTheDocument();

    // Intentar guardar con cupos inválidos (ej. 100 > máximo permitido de 50)
    const inputNombre = screen.getByPlaceholderText(/CrossFit Funcional/i);
    const inputCupos = screen.getByPlaceholderText('20');

    fireEvent.change(inputNombre, { target: { value: 'Spinning Nocturno' } });
    fireEvent.change(inputCupos, { target: { value: '100' } });

    // Disparar submit directamente en el formulario para saltar validación nativa HTML5
    const form = inputNombre.closest('form');
    fireEvent.submit(form);

    expect(window.alert).toHaveBeenCalledWith('El cupo máximo debe estar entre 1 y 50 personas.');

    // Corregir cupos a 25 y enviar
    fireEvent.change(inputCupos, { target: { value: '25' } });
    fireEvent.submit(form);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        'https://69dc3d4084f912a264037cde.mockapi.io/clases',
        expect.objectContaining({
          method: 'POST',
          body: expect.stringContaining('"cupos":25')
        })
      );
    });
  });
});