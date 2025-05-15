import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

class BitcoinBackground {
    constructor() {
        this.bitcoinModels = [];
        this.initialPositions = [];
        this.isAnimating = false;
        this.isMobile = window.innerWidth < 768;

        // Attendre que le DOM soit complètement chargé
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setup());
        } else {
            this.setup();
        }

        // Gérer le redimensionnement de la fenêtre
        window.addEventListener('resize', () => {
            this.isMobile = window.innerWidth < 768;
            this.updateBitcoinPositions();
        });
    }

    setup() {
        const heroSection = document.querySelector('.section.hero-image-right');
        if (!heroSection) {
            console.error('Hero section not found');
            return;
        }

        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ 
            alpha: true,
            antialias: true 
        });
        
        this.init(heroSection);
        this.setupLights();
        this.loadModel();
    }

    init(heroSection) {
        // Setup renderer
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setClearColor(0x000000, 0);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        
        // Add canvas to hero section
        const canvas = this.renderer.domElement;
        canvas.style.position = 'absolute';
        canvas.style.top = '0';
        canvas.style.left = '0';
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        canvas.style.zIndex = '0';
        canvas.style.opacity = '1';
        canvas.style.pointerEvents = 'none';
        heroSection.insertBefore(canvas, heroSection.firstChild);

        // Position camera selon le device
        this.camera.position.z = this.isMobile ? 25 : 20;

        // Handle window resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
            
            // Ajuster la position de la caméra
            this.camera.position.z = this.isMobile ? 25 : 20;
        });
    }

    setupLights() {
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
        this.scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
        directionalLight.position.set(5, 5, 5);
        this.scene.add(directionalLight);

        const directionalLight2 = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight2.position.set(-5, -5, -5);
        this.scene.add(directionalLight2);
    }

    loadModel() {
        const loader = new GLTFLoader();
        loader.load('/images/realistic_3d_bitcoin_model__crypto_asset.glb', (gltf) => {
            this.bitcoin = gltf.scene;
            
            // Créer seulement 3 gros bitcoins
            const numberOfBitcoins = 3;
            
            // Positions de départ pour les 3 bitcoins (desktop)
            this.desktopPositions = [
                { x: -15, y: 10, z: 0 },
                { x: 0, y: -5, z: 0 },
                { x: 15, y: 8, z: 0 }
            ];

            // Positions de départ pour les 3 bitcoins (mobile)
            this.mobilePositions = [
                { x: -5, y: 12, z: 0 },    // En haut
                { x: 5, y: 0, z: 0 },      // Au milieu
                { x: -5, y: -12, z: 0 }    // En bas
            ];
            
            for (let i = 0; i < numberOfBitcoins; i++) {
                const bitcoin = this.bitcoin.clone();
                
                // Taille adaptative selon le device
                const scale = this.isMobile ? 1.8 : 2.5;
                bitcoin.scale.set(scale, scale, scale);
                
                // Positionner les bitcoins selon le device
                const positions = this.isMobile ? this.mobilePositions : this.desktopPositions;
                bitcoin.position.set(
                    positions[i].x,
                    positions[i].y,
                    positions[i].z
                );
                
                // Rotation fixe pour être de face
                bitcoin.rotation.x = 0.1;
                bitcoin.rotation.y = -0.2;
                bitcoin.rotation.z = 0;
                
                this.scene.add(bitcoin);
                this.bitcoinModels.push(bitcoin);
                this.initialPositions.push({
                    x: positions[i].x,
                    y: positions[i].y,
                    z: positions[i].z
                });
            }
            
            // Démarrer l'animation
            this.animate();
        });
    }

    updateBitcoinPositions() {
        if (!this.bitcoinModels.length) return;

        const positions = this.isMobile ? this.mobilePositions : this.desktopPositions;
        const scale = this.isMobile ? 1.8 : 2.5;

        this.bitcoinModels.forEach((bitcoin, index) => {
            // Mettre à jour la taille
            bitcoin.scale.set(scale, scale, scale);

            // Mettre à jour la position initiale
            this.initialPositions[index] = {
                x: positions[index].x,
                y: positions[index].y,
                z: positions[index].z
            };

            // Mettre à jour la position actuelle
            bitcoin.position.set(
                positions[index].x,
                positions[index].y,
                positions[index].z
            );
        });
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        // Animer chaque bitcoin
        this.bitcoinModels.forEach((bitcoin, index) => {
            // Animation de flottement très légère
            const time = Date.now() * 0.0005; // Ralentir l'animation
            const initialPos = this.initialPositions[index];
            
            // Mouvement vertical très subtil
            bitcoin.position.y = initialPos.y + Math.sin(time + index) * 0.3;
            
            // Mouvement latéral minimal
            bitcoin.position.x = initialPos.x + Math.cos(time * 0.5 + index) * 0.2;
            
            // Effet de profondeur très léger
            bitcoin.position.z = Math.sin(time * 0.3 + index) * 0.1;
        });

        this.renderer.render(this.scene, this.camera);
    }
}

// Initialize
new BitcoinBackground();
