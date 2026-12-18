/* Componente llamado `AccessDenied`, este componente renderiza un mensaje de Error Acceso Denegado
 */
export const AccessDenied = () => (
    <div className="flex min-h-screen items-center justify-center bg-red-100">
        <div className="text-center">
            <h1 className="text-4xl font-bold text-red-600">Acceso Denegado</h1>
            <p className="mt-4 text-lg">
                No tienes permiso para acceder a esta página.
            </p>
            <a href="/" className="mt-6 text-blue-600 hover:underline">
                Volver al inicio
            </a>
        </div>
    </div>
);
