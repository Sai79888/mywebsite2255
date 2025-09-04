// ===== EMOTION DETECTOR CLASS =====
class EmotionDetector {
    constructor() {
        // Get DOM elements
        this.video = document.getElementById('videoElement');
        this.startBtn = document.getElementById('startBtn');
        this.stopBtn = document.getElementById('stopBtn');
        this.captureBtn = document.getElementById('captureBtn');
        this.statusDot = document.getElementById('statusDot');
        this.statusText = document.getElementById('statusText');
        this.emotionGrid = document.getElementById('emotionGrid');
        this.loading = document.getElementById('loading');
        this.startText = document.getElementById('startText');
        
        // State variables
        this.isDetecting = false;
        this.detectionInterval = null;
        
        // Emotion data array
        this.emotions = [
            { name: 'Happy', emoji: '😊', confidence: 0 },
            { name: 'Sad', emoji: '😢', confidence: 0 },
            { name: 'Angry', emoji: '😠', confidence: 0 },
            { name: 'Surprised', emoji: '😲', confidence: 0 },
            { name: 'Fear', emoji: '😨', confidence: 0 },
            { name: 'Disgusted', emoji: '🤢', confidence: 0 },
            { name: 'Neutral', emoji: '😐', confidence: 0 }
        ];
        
        // Initialize the application
        this.initializeEvents();
        this.createEmotionCards();
        this.createParticles();
    }
    
    // ===== EVENT LISTENERS =====
    initializeEvents() {
        this.startBtn.addEventListener('click', () => this.startDetection());
        this.stopBtn.addEventListener('click', () => this.stopDetection());
        this.captureBtn.addEventListener('click', () => this.captureFrame());
    }
    
    // ===== CAMERA FUNCTIONS =====
    async startDetection() {
        try {
            this.showLoading(true);
            
            // Request camera access
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { 
                    width: { ideal: 640 },
                    height: { ideal: 480 }
                }
            });
            
            // Set video source
            this.video.srcObject = stream;
            this.isDetecting = true;
            
            // Update UI
            this.updateStatus(true, 'Camera Active - Detecting Emotions');
            this.updateButtons(true);
            
            // Start emotion detection simulation
            this.startEmotionDetection();
            
            this.showLoading(false);
            
        } catch (error) {
            console.error('Error accessing camera:', error);
            this.updateStatus(false, 'Camera Access Denied');
            this.showLoading(false);
            alert('Camera access was denied. Please allow camera permissions and try again.');
        }
    }
    
    stopDetection() {
        // Stop camera stream
        if (this.video.srcObject) {
            const tracks = this.video.srcObject.getTracks();
            tracks.forEach(track => track.stop());
        }
        
        // Reset state
        this.isDetecting = false;
        this.updateStatus(false, 'Camera Inactive');
        this.updateButtons(false);
        
        // Clear detection interval
        if (this.detectionInterval) {
            clearInterval(this.detectionInterval);
        }
        
        // Reset emotions
        this.emotions.forEach(emotion => emotion.confidence = 0);
        this.updateEmotionCards();
    }
    
    // ===== EMOTION DETECTION SIMULATION =====
    startEmotionDetection() {
        this.detectionInterval = setInterval(() => {
            if (this.isDetecting) {
                this.simulateEmotionDetection();
            }
        }, 2000); // Update every 2 seconds
    }
    
    simulateEmotionDetection() {
        // Generate realistic emotion detection data
        this.emotions.forEach(emotion => {
            // Create base confidence with natural variation
            const baseConfidence = Math.random() * 100;
            const timeVariation = Math.sin(Date.now() / 1000) * 10;
            const finalConfidence = Math.max(0, Math.min(100, baseConfidence + timeVariation));
            
            emotion.confidence = finalConfidence;
        });
        
        // Make one emotion more dominant (realistic behavior)
        const dominantIndex = Math.floor(Math.random() * this.emotions.length);
        this.emotions[dominantIndex].confidence = Math.max(60, this.emotions[dominantIndex].confidence);
        
        // Update the display
        this.updateEmotionCards();
    }
    
    // ===== CAPTURE FUNCTIONALITY =====
    captureFrame() {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Set canvas size to match video
        canvas.width = this.video.videoWidth;
        canvas.height = this.video.videoHeight;
        
        // Draw current video frame to canvas
        ctx.drawImage(this.video, 0, 0);
        
        // Create and download image
        canvas.toBlob(blob => {
            const url = URL.createObjectURL(blob);
            const downloadLink = document.createElement('a');
            downloadLink.href = url;
            downloadLink.download = `emotion_capture_${Date.now()}.png`;
            downloadLink.click();
            URL.revokeObjectURL(url);
        });
        
        // Add visual capture effect
        this.addCaptureEffect();
    }
    
    addCaptureEffect() {
        const overlay = document.querySelector('.camera-overlay');
        overlay.style.background = 'rgba(255, 255, 255, 0.8)';
        setTimeout(() => {
            overlay.style.background = 'transparent';
        }, 200);
    }
    
    // ===== UI UPDATE FUNCTIONS =====
    updateStatus(active, text) {
        this.statusDot.className = `status-dot ${active ? 'active' : ''}`;
        this.statusText.textContent = text;
    }
    
    updateButtons(detecting) {
        this.startBtn.disabled = detecting;
        this.stopBtn.disabled = !detecting;
        this.captureBtn.disabled = !detecting;
    }
    
    showLoading(show) {
        if (show) {
            this.loading.classList.remove('hidden');
            this.startText.textContent = 'Starting...';
        } else {
            this.loading.classList.add('hidden');
            this.startText.textContent = 'Start Detection';
        }
    }
    
    // ===== EMOTION CARD FUNCTIONS =====
    createEmotionCards() {
        this.emotions.forEach((emotion, index) => {
            const card = document.createElement('div');
            card.className = 'emotion-card';
            card.innerHTML = `
                <div class="emotion-emoji">${emotion.emoji}</div>
                <div class="emotion-name">${emotion.name}</div>
                <div class="emotion-confidence">0%</div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: 0%"></div>
                </div>
            `;
            this.emotionGrid.appendChild(card);
        });
    }
    
    updateEmotionCards() {
        const cards = this.emotionGrid.children;
        let maxConfidence = 0;
        let dominantIndex = 0;
        
        // Update each emotion card
        this.emotions.forEach((emotion, index) => {
            const card = cards[index];
            const confidence = Math.round(emotion.confidence);
            const confidenceElement = card.querySelector('.emotion-confidence');
            const progressFill = card.querySelector('.progress-fill');
            
            // Update confidence display and progress bar
            confidenceElement.textContent = `${confidence}%`;
            progressFill.style.width = `${confidence}%`;
            
            // Find dominant emotion
            if (confidence > maxConfidence) {
                maxConfidence = confidence;
                dominantIndex = index;
            }
            
            // Remove active class from all cards
            card.classList.remove('active');
        });
        
        // Highlight dominant emotion if confidence is high enough
        if (maxConfidence > 30) {
            cards[dominantIndex].classList.add('active');
        }
    }
    
    // ===== BACKGROUND EFFECTS =====
    createParticles() {
        const particles = document.getElementById('particles');
        const particleCount = 50;
        
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            
            // Random particle properties
            const size = Math.random() * 5 + 2;
            const x = Math.random() * 100;
            const y = Math.random() * 100;
            const delay = Math.random() * 6;
            
            // Apply styles
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            particle.style.left = `${x}%`;
            particle.style.top = `${y}%`;
            particle.style.animationDelay = `${delay}s`;
            
            particles.appendChild(particle);
        }
    }
}

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    // Create new instance of EmotionDetector when page loads
    new EmotionDetector();
});

// ===== INTERACTIVE MOUSE EFFECTS =====
document.addEventListener('mousemove', (e) => {
    const particles = document.querySelectorAll('.particle');
    const mouseX = e.clientX / window.innerWidth;
    const mouseY = e.clientY / window.innerHeight;
    
    // Make particles follow mouse subtly
    particles.forEach((particle, index) => {
        const speed = (index % 5 + 1) * 0.5;
        const x = mouseX * speed;
        const y = mouseY * speed;
        
        particle.style.transform += ` translate(${x}px, ${y}px)`;
    });
});

// ===== ERROR HANDLING =====
window.addEventListener('error', (e) => {
    console.error('Application error:', e.error);
});

// ===== UTILITY FUNCTIONS =====
function formatTimestamp() {
    const now = new Date();
    return now.toLocaleTimeString();
}

function generateRandomEmotion() {
    const emotions = ['happy', 'sad', 'angry', 'surprised', 'fear', 'disgusted', 'neutral'];
    return emotions[Math.floor(Math.random() * emotions.length)];
}