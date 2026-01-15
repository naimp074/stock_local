import React, { createContext, useContext, useEffect, useState } from 'react';
import api, { setToken, removeToken } from '../lib/apiClient';

const AuthContext = createContext(undefined);

const STORAGE_KEY_USUARIO = 'usuario_actual';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const USE_BACKEND_AUTH = true; // Cambiar a false para usar solo localStorage

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    // Cargar usuario desde localStorage al iniciar
    const usuarioGuardado = localStorage.getItem(STORAGE_KEY_USUARIO);
    const token = localStorage.getItem('auth_token');
    
    if (usuarioGuardado && token) {
      try {
        const usuarioData = JSON.parse(usuarioGuardado);
        setUsuario(usuarioData);
        
        // Verificar token con el backend si est? disponible
        if (USE_BACKEND_AUTH) {
          verificarToken(token);
        }
      } catch (e) {
        console.error('Error cargando usuario:', e);
        removeToken();
        localStorage.removeItem(STORAGE_KEY_USUARIO);
      }
    }
    setCargando(false);
  }, []);

  async function verificarToken(token) {
    try {
      const response = await fetch(`${API_URL}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data) {
          setUsuario({
            id: data.data._id || data.data.id,
            email: data.data.email,
            nombre: data.data.nombre,
            rol: data.data.rol
          });
        }
      } else {
        // Token inv?lido, limpiar
        removeToken();
        localStorage.removeItem(STORAGE_KEY_USUARIO);
        setUsuario(null);
      }
    } catch (error) {
      console.warn('Error verificando token, usando datos locales:', error);
    }
  }

  async function login(email, password) {
    try {
      if (USE_BACKEND_AUTH) {
        // Intentar login con el backend
        try {
          console.log('Intentando conectar a:', `${API_URL}/auth/login`);
          
          const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
          });

          // Verificar si la respuesta es JSON v?lido
          let data;
          const contentType = response.headers.get('content-type');
          if (contentType && contentType.includes('application/json')) {
            data = await response.json();
          } else {
            const text = await response.text();
            console.error('Respuesta no JSON del backend:', text);
            throw new Error(`Error del servidor: ${response.status} ${response.statusText}`);
          }

          if (response.ok && data.success) {
            // Guardar token
            setToken(data.token);
            
            // Guardar datos del usuario
            const usuarioData = {
              id: data.data.id || data.data._id,
              email: data.data.email,
              nombre: data.data.nombre,
              rol: data.data.rol
            };
            
            localStorage.setItem(STORAGE_KEY_USUARIO, JSON.stringify(usuarioData));
            setUsuario(usuarioData);
            return usuarioData;
          } else {
            // Si el login falla, mostrar error (NO crear usuario autom?ticamente)
            throw new Error(data.message || 'Credenciales inv?lidas');
          }
        } catch (error) {
          console.error('Error en login:', error);
          
          // Si hay error de conexi?n, verificar si es un error de red o de autenticaci?n
          if (error.message && !error.message.includes('Credenciales')) {
            // Solo usar fallback si es un error de conexi?n, no de autenticaci?n
            if (error.message.includes('Failed to fetch') || 
                error.message.includes('NetworkError') ||
                error.message.includes('Network request failed') ||
                error.name === 'TypeError') {
              
              console.warn('Backend no disponible, intentando fallback local');
              
              // Fallback a modo local solo si el backend no est? disponible
              const usuarios = JSON.parse(localStorage.getItem('usuarios_registrados') || '[]');
              const usuarioEncontrado = usuarios.find(u => u.email === email && u.password === password);
              
              if (!usuarioEncontrado) {
                throw new Error(`No se puede conectar al backend (${API_URL}). Verifica que est? funcionando y que CORS est? configurado correctamente.`);
              }
              
              const usuarioParaGuardar = { id: usuarioEncontrado.id, email: usuarioEncontrado.email };
              localStorage.setItem(STORAGE_KEY_USUARIO, JSON.stringify(usuarioParaGuardar));
              setUsuario(usuarioParaGuardar);
              return usuarioParaGuardar;
            }
          }
          // Re-lanzar el error para que se muestre al usuario
          throw error;
        }
      }
      
      // Modo local (fallback solo si USE_BACKEND_AUTH es false)
      const usuarios = JSON.parse(localStorage.getItem('usuarios_registrados') || '[]');
      const usuarioEncontrado = usuarios.find(u => u.email === email && u.password === password);
      
      if (!usuarioEncontrado) {
        throw new Error('Credenciales inv?lidas');
      }
      
      const usuarioParaGuardar = { id: usuarioEncontrado.id, email: usuarioEncontrado.email };
      localStorage.setItem(STORAGE_KEY_USUARIO, JSON.stringify(usuarioParaGuardar));
      setUsuario(usuarioParaGuardar);
      return usuarioParaGuardar;
    } catch (error) {
      throw error;
    }
  }

  async function registrar(email, password, nombre = null) {
    try {
      if (USE_BACKEND_AUTH) {
        const response = await fetch(`${API_URL}/auth/registro`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email,
            password,
            nombre: nombre || email.split('@')[0]
          })
        });

        const data = await response.json();

        if (response.ok && data.success) {
          setToken(data.token);
          
          const usuarioData = {
            id: data.data.id || data.data._id,
            email: data.data.email,
            nombre: data.data.nombre,
            rol: data.data.rol
          };
          
          localStorage.setItem(STORAGE_KEY_USUARIO, JSON.stringify(usuarioData));
          setUsuario(usuarioData);
          return usuarioData;
        } else {
          throw new Error(data.message || 'Error al registrar usuario');
        }
      }
    } catch (error) {
      console.error('Error registrando usuario:', error);
      throw error;
    }
  }

  async function logout() {
    removeToken();
    localStorage.removeItem(STORAGE_KEY_USUARIO);
    setUsuario(null);
  }

  const value = { usuario, login, logout, cargando, registrar };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}

// Export default opcional (por si en alg?n lugar importan default)
export default AuthProvider;
