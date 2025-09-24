import { useCallback, useEffect, useState, useRef } from 'react'
import axios from 'axios'

import Card from './components/card'
import SearchInput from './components/searchinput'

export default function App() {
  const [usuarios, setUsuarios] = useState([])
  const [filtrados, setFiltrados] = useState([])
  const [loading, setLoading] = useState(false) // carga inicial
  const [loadingFiltro, setLoadingFiltro] = useState(false) // carga filtro
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState(null)
  const timeoutRef = useRef(null)

  const obtenerUsuarios = async () => {
    setLoading(true)
    try {
      const response = await axios.get('http://localhost:4000/usuarios')
      setUsuarios(response.data)
      setFiltrados(response.data)
    } catch (error) {
      console.error('Error al obtener usuarios:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    obtenerUsuarios()
  }, [])

  const filtrarUsuarios = useCallback((query) => {
    setLoadingFiltro(true)  // activar spinner filtro

    if (timeoutRef.current) clearTimeout(timeoutRef.current)

    timeoutRef.current = setTimeout(() => {
      const q = query.trim().toLowerCase()
      const resultados = usuarios.filter(usuario =>
        [usuario.nombre, usuario.perfil, usuario.intereses, usuario.email].some(campo =>
          String(campo).toLowerCase().includes(q)
        )
      )
      setFiltrados(resultados)
      setLoadingFiltro(false)  // desactivar spinner filtro
    }, 300) // pequeño delay para simular búsqueda
  }, [usuarios])

  const abrirModal = (usuario) => {
    setUsuarioSeleccionado(usuario)
  }

  const cerrarModal = () => {
    setUsuarioSeleccionado(null)
  }

  return (
    <div className='min-h-screen bg-gray-100 p-4'>
      <h1 className='text-3xl font-bold text-center mb-4'>BUSCADOR DE USUARIOS</h1>
      <SearchInput onSearch={filtrarUsuarios} />

      {/* Spinner carga inicial */}
      {loading && (
        <div className="flex justify-center mt-10">
          <div className="loader"></div>
        </div>
      )}

      {/* Spinner filtro y resultados */}
      {!loading && loadingFiltro && (
        <div className="flex justify-center mt-10">
          <div className="loader"></div>
        </div>
      )}

      {!loading && !loadingFiltro && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          {filtrados.map(usuario => (
            <div key={usuario.id} onClick={() => abrirModal(usuario)}>
              <Card usuario={usuario} />
            </div>
          ))}
        </div>
      )}

      {/* Modal animado */}
      {usuarioSeleccionado && (
        <div className="modal-overlay" onClick={cerrarModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button onClick={cerrarModal} className="modal-close-btn">&times;</button>
            <img
              src={usuarioSeleccionado.foto}
              alt={usuarioSeleccionado.nombre}
              className="w-24 h-24 rounded-full mx-auto mb-4"
            />
            <h2 className="text-center text-2xl font-bold mb-2">{usuarioSeleccionado.nombre}</h2>
            <p className="text-center text-gray-700 mb-1"><strong>Perfil:</strong> {usuarioSeleccionado.perfil}</p>
            <p className="text-center text-gray-700 mb-1"><strong>Intereses:</strong> {usuarioSeleccionado.intereses}</p>
            <p className="text-center text-blue-600 mt-1"><strong>Email:</strong> {usuarioSeleccionado.email}</p>
          </div>
        </div>
      )}

      <style jsx>{`
        .loader {
          width: 24px;
          height: 24px;
          border: 3px solid #ccc;
          border-top-color: #333;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .modal-overlay {
          position: fixed;
          inset: 0;
          background-color: rgba(0,0,0,0.5);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 50;
          animation: fadeIn 0.3s ease forwards;
        }
        .modal-content {
          background: white;
          padding: 1.5rem;
          border-radius: 0.5rem;
          max-width: 400px;
          width: 90%;
          position: relative;
          animation: scaleIn 0.3s ease forwards;
        }
        /* Close button */
        .modal-close-btn {
          position: absolute;
          top: 0.5rem;
          right: 0.75rem;
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          color: #555;
          transition: color 0.2s ease;
        }
        .modal-close-btn:hover {
          color: #000;
        }
        @keyframes fadeIn {
          from {opacity: 0;}
          to {opacity: 1;}
        }
        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.8);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>
    </div>
  )
}
