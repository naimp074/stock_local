import React, { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(undefined);

const STORAGE_KEY_USUARIO = 'usuario_actual';
const STORAGE_KEY_USUARIOS = 'usuarios_registrados';

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    // Cargar usuario desde localStorage al iniciar
    const usuarioGuardado = localStorage.getItem(STORAGE_KEY_USUARIO);
    if (usuarioGuardado) {
      try {
        setUsuario(JSON.parse(usuarioGuardado));
      } catch (e) {
        console.error('Error cargando usuario:', e);
      }
    }
    setCargando(false);
  }, []);

  async function login(email, password) {
    // Obtener usuarios registrados
    const usuarios = JSON.parse(localStorage.getItem(STORAGE_KEY_USUARIOS) || '[]');
    
    // Buscar usuario
    const usuarioEncontrado = usuarios.find(u => u.email === email && u.password === password);
    
    if (!usuarioEncontrado) {
      // Si no existe, crear uno nuevo (modo demo)
      const nuevoUsuario = {
        id: `user-${Date.now()}`,
        email: email,
        password: password
      };
      usuarios.push(nuevoUsuario);
      localStorage.setItem(STORAGE_KEY_USUARIOS, JSON.stringify(usuarios));
      
      const usuarioParaGuardar = { id: nuevoUsuario.id, email: nuevoUsuario.email };
      localStorage.setItem(STORAGE_KEY_USUARIO, JSON.stringify(usuarioParaGuardar));
      setUsuario(usuarioParaGuardar);
      return usuarioParaGuardar;
    }
    
    const usuarioParaGuardar = { id: usuarioEncontrado.id, email: usuarioEncontrado.email };
    localStorage.setItem(STORAGE_KEY_USUARIO, JSON.stringify(usuarioParaGuardar));
    setUsuario(usuarioParaGuardar);
    return usuarioParaGuardar;
  }

  async function logout() {
    localStorage.removeItem(STORAGE_KEY_USUARIO);
    setUsuario(null);
  }

  const value = { usuario, login, logout, cargando };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}

// Export default opcional (por si en algún lugar importan default)
export default AuthProvider;
