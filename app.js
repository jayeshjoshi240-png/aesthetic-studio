const canvas = document.getElementById('imageCanvas');
const ctx = canvas.getContext('2d');
const uploadZone = document.querySelector('.canvas-wrapper');
const imageUpload = document.getElementById('imageUpload');

// State & History Management
let img = new Image();
let state = { brightness: 100, contrast: 100, saturation: 100, isFlipped: false, symGrid: false, preset: 'none' };
let undoStack = [];
let redoStack = [];
const MAX_HISTORY = 10;

const sliders = {
    brightness: document.getElementById('brightness'),
    contrast: document.getElementById('contrast'),
    saturation: document.getElementById('saturation')
};

// --- DRAG & DROP LOGIC ---
['dragenter', 'dragover', 'dragleave', 'drop'].forEach(evt => uploadZone.addEventListener(evt, e => { 
    e.preventDefault(); 
    e.stopPropagation(); 
}));

['dragenter', 'dragover'].forEach(evt => uploadZone.addEventListener(evt, () => {
    uploadZone.style.borderColor = 'var(--accent)';
    uploadZone.style.backgroundColor = 'rgba(59, 130, 246, 0.05)';
}));

['dragleave', 'drop'].forEach(evt => uploadZone.addEventListener(evt, () => {
    uploadZone.style.borderColor = 'var(--border-color)';
    uploadZone.style.backgroundColor = 'transparent';
}));

uploadZone.addEventListener('drop', (e) => {
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) processFile(file);
});

imageUpload.addEventListener('change', (e) => { 
    if (e.target.files[0]) processFile(e.target.files[0]); 
});

function processFile(file) {
    const reader = new FileReader();
    reader.onload = (event) => img.src = event.target.result;
    reader.readAsDataURL(file);
}

img.onload = () => {
    // Scale down huge images to prevent canvas lag and memory issues
    const MAX = 2000;
    let w = img.width, h = img.height;
    if (w > MAX) { 
        h = Math.round(h * (MAX / w)); 
        w = MAX; 
    }
    
    canvas.width = w; 
    canvas.height = h;
    canvas.style.display = 'block';
    document.getElementById('uploadPrompt').style.display = 'none';
    uploadZone.style.border = 'none';
    
    resetState();
    render();
};

// --- CORE RENDER ENGINE ---
function render() {
    if (!img.src) return;
    
    // Clear canvas before redrawing
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();

    // 1. Build CSS Filter String
    const filterRecipes = {
        'none': '',
        'vintage': 'sepia(60%) contrast(110%) brightness(90%)',
        'noir': 'grayscale(100%) contrast(120%)',
        'cyberpunk': 'hue-rotate(90deg) saturate(200%) contrast(110%)'
    };
    ctx.filter = `brightness(${state.brightness}%) contrast(${state.contrast}%) saturate(${state.saturation}%) ${filterRecipes[state.preset]}`;

    // 2. Matrix Transforms (Flipping)
    if (state.isFlipped) { 
        ctx.translate(canvas.width, 0); 
        ctx.scale(-1, 1); 
    }

    // 3. Draw image and extract data
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    ctx.restore();
    
    // Run analytics immediately after image is drawn with filters
    analyzeData(); 

    // 4. Overlays (Drawn after filter/flip restoration so guides aren't filtered)
    if (state.symGrid) {
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.8)'; 
        ctx.lineWidth = 3;
        ctx.beginPath();
        // Vertical center
        ctx.moveTo(canvas.width/2, 0); 
        ctx.lineTo(canvas.width/2, canvas.height);
        // Horizontal thirds
        ctx.moveTo(0, canvas.height*0.33); 
        ctx.lineTo(canvas.width, canvas.height*0.33);
        ctx.moveTo(0, canvas.height*0.66); 
        ctx.lineTo(canvas.width, canvas.height*0.66);
        ctx.stroke();
    }
}

// --- ANALYTICS ENGINE ---
function analyzeData() {
    // 1. Metadata
    document.getElementById('metaRes').innerText = `${img.width} x ${img.height}`;
    document.getElementById('metaMP').innerText = ((img.width * img.height) / 1000000).toFixed(1) + " MP";

    // Grab raw pixel data from the canvas
    const pixelData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    
    // 2. Palette Extraction (Sample 5 distinct zones)
    const zones = [0.2, 0.8, 0.5, 0.3, 0.7].map(pct => Math.floor((canvas.width * canvas.height * pct)) * 4);
    const pal = document.getElementById('colorPalette');
    pal.innerHTML = ''; // Clear old swatches
    
    zones.forEach(i => {
        i = i - (i % 4); // Align to the start of a pixel block (R, G, B, A)
        const hex = "#" + ((1<<24) + (pixelData[i]<<16) + (pixelData[i+1]<<8) + pixelData[i+2]).toString(16).slice(1);
        pal.innerHTML += `<div class="color-swatch" style="background:${hex}" title="${hex}"></div>`;
    });

    // 3. RGB Average Bar Stats
    let rTot = 0, gTot = 0, bTot = 0;
    for (let i = 0; i < pixelData.length; i += 4) {
        rTot += pixelData[i]; 
        gTot += pixelData[i+1]; 
        bTot += pixelData[i+2];
    }
    const count = pixelData.length / 4;
    const maxBar = Math.max(rTot/count, gTot/count, bTot/count, 1);
    
    document.getElementById('barRed').style.width = `${((rTot/count)/maxBar)*100}%`;
    document.getElementById('barGreen').style.width = `${((gTot/count)/maxBar)*100}%`;
    document.getElementById('barBlue').style.width = `${((bTot/count)/maxBar)*100}%`;

    // 4. Draw Advanced Curve Histogram
    drawHistogram(pixelData);
}

function drawHistogram(pixelData) {
    const histCanvas = document.getElementById('histogramCanvas');
    if (!histCanvas) return; // Failsafe if canvas isn't in HTML yet
    
    const hCtx = histCanvas.getContext('2d');
    
    let r = new Array(256).fill(0);
    let g = new Array(256).fill(0);
    let b = new Array(256).fill(0);

    for (let i = 0; i < pixelData.length; i += 4) {
        r[pixelData[i]]++;
        g[pixelData[i+1]]++;
        b[pixelData[i+2]]++;
    }

    const maxVal = Math.max(...r, ...g, ...b, 1);
    
    hCtx.clearRect(0, 0, histCanvas.width, histCanvas.height);
    hCtx.globalCompositeOperation = 'screen'; // Blend colors where curves overlap

    const barWidth = histCanvas.width / 256;
    
    function drawCurve(dataArray, color) {
        hCtx.strokeStyle = color;
        hCtx.lineWidth = 1.5;
        hCtx.beginPath();
        hCtx.moveTo(0, histCanvas.height - (dataArray[0] / maxVal) * histCanvas.height);
        
        for (let i = 1; i < 256; i++) {
            let x = i * barWidth;
            let y = histCanvas.height - (dataArray[i] / maxVal) * histCanvas.height;
            hCtx.lineTo(x, y);
        }
        hCtx.stroke();
    }

    drawCurve(r, 'rgba(255, 77, 77, 0.9)');
    drawCurve(g, 'rgba(77, 255, 77, 0.9)');
    drawCurve(b, 'rgba(77, 130, 255, 0.9)');
}

// --- HISTORY & STATE MANAGEMENT ---
function saveHistory() {
    undoStack.push({ ...state });
    if (undoStack.length > MAX_HISTORY) undoStack.shift();
    redoStack = []; // Clear redo stack on new action
}

function updateUI() {
    // Sync sliders
    Object.keys(sliders).forEach(key => {
        sliders[key].value = state[key];
        sliders[key].previousElementSibling.querySelector('span').innerText = `${state[key]}%`;
    });
    // Sync filter buttons
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    const activeBtn = document.querySelector(`[data-filter="${state.preset}"]`);
    if(activeBtn) activeBtn.classList.add('active');
}

function resetState() {
    undoStack = []; 
    redoStack = [];
    state = { brightness: 100, contrast: 100, saturation: 100, isFlipped: false, symGrid: false, preset: 'none' };
    updateUI(); 
    render();
}

// --- EVENT LISTENERS ---

// Sliders
Object.keys(sliders).forEach(key => {
    // Save history only when user stops dragging
    sliders[key].addEventListener('change', (e) => { 
        saveHistory(); 
        state[key] = e.target.value; 
        render(); 
    });
    // Update live while dragging
    sliders[key].addEventListener('input', (e) => {
        e.target.previousElementSibling.querySelector('span').innerText = `${e.target.value}%`;
        state[key] = e.target.value;
        render();
    });
});

// Filters
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        saveHistory();
        state.preset = e.target.getAttribute('data-filter');
        updateUI(); 
        render();
    });
});

// Tools
document.getElementById('btnFlip').addEventListener('click', () => { 
    saveHistory(); 
    state.isFlipped = !state.isFlipped; 
    render(); 
});

document.getElementById('btnSymmetry').addEventListener('click', () => { 
    saveHistory(); 
    state.symGrid = !state.symGrid; 
    render(); 
});

// Undo / Redo
document.getElementById('btnUndo').addEventListener('click', () => {
    if (undoStack.length > 0) { 
        redoStack.push({ ...state }); 
        state = undoStack.pop(); 
        updateUI(); 
        render(); 
    }
});

document.getElementById('btnRedo').addEventListener('click', () => {
    if (redoStack.length > 0) { 
        undoStack.push({ ...state }); 
        state = redoStack.pop(); 
        updateUI(); 
        render(); 
    }
});

// Export
document.getElementById('btnDownload').addEventListener('click', () => {
    if (!img.src) return;
    const link = document.createElement('a');
    link.download = 'aesthetic-studio-export.png';
    link.href = canvas.toDataURL('image/png', 1.0);
    link.click();
});