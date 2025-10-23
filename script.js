document.addEventListener('DOMContentLoaded', () => {
    const googleSignInBtn = document.querySelector('.google-signin-btn');

    googleSignInBtn.addEventListener('click', () => {
        // En una aplicación real, aquí integrarías el SDK de Google Sign-In.
        // Después de una autenticación EXITOSA, redirigirías al usuario.
        
        // **Simulación de inicio de sesión y redirección:**
        
        // Simplemente redirigimos al hacer clic para saltar a la siguiente interfaz.
        // Asumiendo que 'onboarding.html' está en el mismo nivel que 'index.html'
        window.location.href = 'onboarding.html'; 

        // NOTA: Si usaste la estructura de carpetas 'assets/js' para este archivo,
        // la ruta de redirección es la misma ya que es relativa a la página actual.
        
    });
});