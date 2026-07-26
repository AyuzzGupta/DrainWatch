document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize Map
    initMap();

    // 2. Setup Form Interactions
    setupPredictForm();

    // 3. Load Charts
    loadCharts();

    // 4. Setup Scroll Animations
    setupScrollAnimations();
});

// Mock drain locations for the map
const DRAIN_LOCATIONS = [
    { name: "Delhi Najafgarh Drain", lat: 28.6139, lng: 77.2090, status: "HIGH", level: 6.2, rainfall: 120 },
    { name: "Ghaziabad Main Drain", lat: 28.6692, lng: 77.4538, status: "MEDIUM", level: 4.5, rainfall: 80 },
    { name: "Lucknow Gomti Basin", lat: 26.8467, lng: 80.9462, status: "LOW", level: 2.1, rainfall: 30 },
    { name: "Kanpur Sisamau", lat: 26.4499, lng: 80.3319, status: "HIGH", level: 5.8, rainfall: 150 },
    { name: "Patna Badshahi Nala", lat: 25.5941, lng: 85.1376, status: "MEDIUM", level: 3.9, rainfall: 60 },
    { name: "Varanasi Assi Nala", lat: 25.3176, lng: 83.0060, status: "LOW", level: 1.8, rainfall: 25 },
    { name: "Prayagraj Chachar Nala", lat: 25.4358, lng: 81.8463, status: "LOW", level: 2.0, rainfall: 20 },
    { name: "Agra Mantola Drain", lat: 27.1767, lng: 78.0081, status: "MEDIUM", level: 3.5, rainfall: 50 }
];

function initMap() {
    // Initialize Leaflet map centered on UP/Delhi region
    const map = L.map('map').setView([26.8, 80.9], 6);

    // Add OpenStreetMap tiles (free, no API key needed)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 18
    }).addTo(map);

    // Add markers
    DRAIN_LOCATIONS.forEach(drain => {
        let color = '#3D6B35'; // Low
        if (drain.status === 'HIGH') color = '#D9381E';
        if (drain.status === 'MEDIUM') color = '#D98C1E';

        const markerHtmlStyles = `
            background-color: ${color};
            width: 1rem;
            height: 1rem;
            display: block;
            left: -0.5rem;
            top: -0.5rem;
            position: relative;
            border-radius: 2rem 2rem 0;
            transform: rotate(45deg);
            border: 1px solid #FFFFFF;
            box-shadow: 0 1px 3px rgba(0,0,0,0.3);
        `;

        const icon = L.divIcon({
            className: "custom-pin",
            iconAnchor: [0, 12],
            labelAnchor: [-6, 0],
            popupAnchor: [0, -15],
            html: `<span style="${markerHtmlStyles}"></span>`
        });

        const popupContent = `
            <div style="font-family: 'Inter', sans-serif;">
                <h4 style="margin: 0 0 5px 0; color: #2D4A22;">${drain.name}</h4>
                <p style="margin: 0;"><b>Risk Level:</b> <span style="color:${color}; font-weight:bold;">${drain.status}</span></p>
                <p style="margin: 0;"><b>Water Level:</b> ${drain.level} m</p>
                <p style="margin: 0;"><b>Rainfall:</b> ${drain.rainfall} mm</p>
                <p style="margin: 5px 0 0 0; font-size: 0.8rem; color: #666;">Last updated: Just now</p>
            </div>
        `;

        L.marker([drain.lat, drain.lng], { icon: icon })
            .addTo(map)
            .bindPopup(popupContent);
    });
}

function setupPredictForm() {
    const form = document.getElementById('prediction-form');
    
    // Sync slider values to spans
    const inputsToSync = ['rainfall', 'temperature', 'humidity'];
    inputsToSync.forEach(id => {
        const input = document.getElementById(id);
        const span = document.getElementById(`val-${id === 'temperature' ? 'temp' : id}`);
        input.addEventListener('input', (e) => {
            span.textContent = e.target.value;
        });
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('btn-predict');
        btn.textContent = 'Predicting...';
        btn.disabled = true;

        // Gather data
        const payload = {
            "Rainfall (mm)": parseFloat(document.getElementById('rainfall').value),
            "Temperature (°C)": parseFloat(document.getElementById('temperature').value),
            "Humidity (%)": parseFloat(document.getElementById('humidity').value),
            "River Discharge (m³/s)": parseFloat(document.getElementById('discharge').value),
            "Water Level (m)": parseFloat(document.getElementById('waterlevel').value),
            "Elevation (m)": parseFloat(document.getElementById('elevation').value),
            "Population Density": document.getElementById('population').value,
            "Historical Floods": document.getElementById('historical').checked ? 1 : 0,
            // Mocking categorical for demo since form doesn't collect them all to keep it clean
            "Land Cover": "Urban",
            "Soil Type": "Loam",
            "Infrastructure": "1"
        };

        try {
            const res = await fetch('/predict', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            
            if (res.ok) {
                updateGauge(data.risk_level, data.message);
            } else {
                updateGauge("ERROR", data.error || "An error occurred");
            }
        } catch (err) {
            updateGauge("ERROR", "Failed to connect to backend.");
        } finally {
            btn.textContent = 'Predict Flood Risk';
            btn.disabled = false;
        }
    });
}

function updateGauge(risk, message) {
    const gaugeValue = document.getElementById('gauge-value');
    const riskLabel = document.getElementById('risk-label');
    const expl = document.getElementById('risk-explanation');
    
    // Total stroke-dasharray is approx 125.6 for a semi-circle of r=40
    let offset = 125.6; // Empty
    let color = '#3D6B35';
    
    if (risk === 'LOW') {
        offset = 125.6 * 0.75; // 25% fill
        color = '#3D6B35';
    } else if (risk === 'MEDIUM') {
        offset = 125.6 * 0.50; // 50% fill
        color = '#D98C1E';
    } else if (risk === 'HIGH') {
        offset = 125.6 * 0.10; // 90% fill
        color = '#D9381E';
    }

    gaugeValue.style.strokeDashoffset = offset;
    gaugeValue.style.stroke = color;
    
    riskLabel.textContent = risk;
    riskLabel.style.color = color;
    
    expl.textContent = message;
    
    if (risk === 'HIGH') {
        expl.style.borderLeftColor = '#D9381E';
        expl.style.backgroundColor = 'rgba(217, 56, 30, 0.05)';
    } else if (risk === 'MEDIUM') {
        expl.style.borderLeftColor = '#D98C1E';
        expl.style.backgroundColor = 'rgba(217, 140, 30, 0.05)';
    } else {
        expl.style.borderLeftColor = '#3D6B35';
        expl.style.backgroundColor = '#FFFFFF';
    }
}

async function loadCharts() {
    try {
        // Fetch real rainfall data from our API
        const res = await fetch('/rainfall');
        if (!res.ok) throw new Error('Failed to fetch rainfall data');
        const rainfallData = await res.json();
        
        const labels = Object.keys(rainfallData);
        const data = Object.values(rainfallData);

        // Chart 1: Rainfall (Line)
        const ctxRain = document.getElementById('rainfall-chart').getContext('2d');
        new Chart(ctxRain, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Avg Rainfall (mm)',
                    data: data,
                    borderColor: '#2D4A22',
                    backgroundColor: 'rgba(45, 74, 34, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true } }
            }
        });

    } catch (err) {
        console.error("Error loading rainfall chart:", err);
    }

    // Chart 2: Risk Distribution (Doughnut) - Using standard dataset assumptions
    const ctxDist = document.getElementById('risk-dist-chart').getContext('2d');
    new Chart(ctxDist, {
        type: 'doughnut',
        data: {
            labels: ['Low Risk', 'Medium Risk', 'High Risk'],
            datasets: [{
                data: [45, 35, 20], // Simulated dist based on general modeling
                backgroundColor: ['#3D6B35', '#D98C1E', '#D9381E'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            cutout: '70%',
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });

    // Chart 3: Drain Frequency (Bar)
    const ctxFreq = document.getElementById('drain-freq-chart').getContext('2d');
    new Chart(ctxFreq, {
        type: 'bar',
        data: {
            labels: ['Delhi N.', 'Kanpur S.', 'Ghaziabad', 'Agra M.', 'Patna B.'],
            datasets: [{
                label: 'High Risk Events (Past Year)',
                data: [42, 38, 25, 18, 15],
                backgroundColor: '#C4823A',
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true } }
        }
    });
}

function setupScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.fade-in').forEach(el => {
        observer.observe(el);
    });
}
