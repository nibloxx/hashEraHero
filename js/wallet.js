document.addEventListener('DOMContentLoaded', () => {
    const settingsButton = document.getElementById('settingsButton');
    const settingsModal = document.getElementById('settingsModal');
    const closeModal = document.getElementById('closeModal');

    // Fonction pour ouvrir le modal
    const openModal = () => {
        settingsModal.classList.remove('hidden');
        settingsModal.classList.add('flex');
        document.body.style.overflow = 'hidden';
    };

    // Fonction pour fermer le modal
    const closeModalFunction = () => {
        settingsModal.classList.remove('flex');
        settingsModal.classList.add('hidden');
        document.body.style.overflow = '';
    };

    // Event listeners pour le modal
    settingsButton.addEventListener('click', openModal);
    closeModal.addEventListener('click', closeModalFunction);

    // Fermer le modal en cliquant en dehors
    settingsModal.addEventListener('click', (event) => {
        if (event.target === settingsModal) {
            closeModalFunction();
        }
    });

    // Empêcher la propagation du clic depuis le contenu du modal
    settingsModal.querySelector('.bg-white').addEventListener('click', (event) => {
        event.stopPropagation();
    });

    // Gérer la touche Escape
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !settingsModal.classList.contains('hidden')) {
            closeModalFunction();
        }
    });

    // Initialiser les toggles
    const toggles = document.querySelectorAll('input[type="checkbox"]');
    toggles.forEach(toggle => {
        if (!toggle.disabled) {
            toggle.addEventListener('change', (event) => {
                const setting = event.target.closest('div').querySelector('span').textContent;
                console.log(`${setting} is now ${event.target.checked ? 'enabled' : 'disabled'}`);
            });
        }
    });

    // Gérer le champ de seuil d'envoi
    const thresholdInput = document.querySelector('input[type="text"]');
    thresholdInput.addEventListener('input', (event) => {
        let value = event.target.value.replace(/[^0-9.]/g, '');
        if (value.split('.').length > 2) value = value.replace(/\.+$/, '');
        event.target.value = value;
    });
});
