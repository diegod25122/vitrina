export type CodigoError = 'VALIDACION' | 'CREDENCIALES' | 'RED' | 'PERMISO' | 'NO_ENCONTRADO' | 'DESCONOCIDO';

/** Error de la aplicación con mensaje claro para el usuario */
export class AppError extends Error {
  constructor(public readonly codigo: CodigoError, mensaje: string, public readonly causa?: unknown) {
    super(mensaje);
    this.name = 'AppError';
  }
  static desde(e: unknown, porDefecto = 'Ocurrió un problema. Intenta de nuevo.'): AppError {
    if (e instanceof AppError) return e;
    const m = String((e as any)?.message ?? '');
    if (/network|fetch|timeout/i.test(m)) return new AppError('RED', 'Sin conexión. Revisa tu internet.', e);
    if (/invalid login|invalid credentials|credentials/i.test(m)) return new AppError('CREDENCIALES', 'Correo o contraseña incorrectos.', e);
    if (/already|exists|registered/i.test(m)) return new AppError('VALIDACION', 'Ese correo ya tiene una cuenta.', e);
    if (/permission|not authorized|row-level|unauthorized/i.test(m)) return new AppError('PERMISO', 'No tienes permiso para esto.', e);
    return new AppError('DESCONOCIDO', porDefecto, e);
  }
}
