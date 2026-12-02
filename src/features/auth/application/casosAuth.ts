import { AppError } from '@/shared/domain/AppError';
import type { IAuthRepository } from '../domain/IAuthRepository';
import type { DatosRegistro } from '../domain/Usuario';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** SRP: cada caso de uso tiene una sola responsabilidad */
export class RegistrarUsuario {
  constructor(private readonly repo: IAuthRepository) {}

  ejecutar(d: DatosRegistro) {
    const nombre = d.nombre.trim();
    const email = d.email.trim().toLowerCase();
    if (nombre.length < 3) throw new AppError('VALIDACION', 'Escribe tu nombre (mínimo 3 letras).');
    if (!EMAIL.test(email)) throw new AppError('VALIDACION', 'El correo no es válido.');
    if (d.password.length < 8) throw new AppError('VALIDACION', 'La contraseña debe tener al menos 8 caracteres.');
    if (d.rol !== 'vendedor' && d.rol !== 'cliente') throw new AppError('VALIDACION', 'Elige si eres vendedor o cliente.');
    return this.repo.registrar({ ...d, nombre, email });
  }
}

export class IniciarSesion {
  constructor(private readonly repo: IAuthRepository) {}

  ejecutar(email: string, password: string) {
    const e = email.trim().toLowerCase();
    if (!EMAIL.test(e)) throw new AppError('VALIDACION', 'El correo no es válido.');
    if (!password) throw new AppError('VALIDACION', 'Escribe tu contraseña.');
    return this.repo.iniciarSesion(e, password);
  }
}

export class CerrarSesion {
  constructor(private readonly repo: IAuthRepository) {}
  ejecutar() {
    return this.repo.cerrarSesion();
  }
}

export class ObtenerSesion {
  constructor(private readonly repo: IAuthRepository) {}
  ejecutar() {
    return this.repo.usuarioActual();
  }
}
