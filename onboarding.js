document.addEventListener('DOMContentLoaded', () => {
    const slidesContainer = document.querySelector('.slides-container');
    const slides = document.querySelectorAll('.slide');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const dotsContainer = document.getElementById('dots');

    let currentIndex = 0;
    const totalSlides = slides.length;

    // ... (Funciones createDots y goToSlide son iguales) ...

    // 2. Actualizar los estados de la interfaz
    const updateUI = () => {
        // Mover el carrusel
        slidesContainer.style.transform = `translateX(-${currentIndex * 100 / totalSlides}%)`;

        // Actualizar botones
        prevBtn.disabled = currentIndex === 0;
        
        // CAMBIO: Mostrar texto diferente en la última diapositiva
        if (currentIndex === totalSlides - 1) {
            nextBtn.innerHTML = 'Ir al Dashboard <i class="fas fa-arrow-right"></i>';
        } else {
            nextBtn.innerHTML = 'Siguiente <i class="fas fa-chevron-right"></i>';
        }
    };

    // 3. Navegación principal
    const goToSlide = (index) => {
        if (index >= 0 && index < totalSlides) {
            currentIndex = index;
            updateUI();
        }
    };

    // --- Event Listeners ---
    
    // Botón Anterior
    prevBtn.addEventListener('click', () => {
        goToSlide(currentIndex - 1);
    });

    // Botón Siguiente (CON MARCA DE COMPLETADO)
    nextBtn.addEventListener('click', () => {
        // Verifica si es la última diapositiva
        if (currentIndex === totalSlides - 1) {
            // 1. Establecer la marca de que el onboarding ha sido completado
            localStorage.setItem('onboardingCompleted', 'true'); // <--- AÑADIDO

            // 2. Redirección al dashboard
            window.location.href = 'dashboard.html'; 
        } else {
            // Mover a la siguiente diapositiva
            goToSlide(currentIndex + 1);
        }
    });

    // Inicialización
    createDots();
    updateUI();
});