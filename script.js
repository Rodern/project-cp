// Configuration
const CONFIG = {
    slideDuration: 3000, // 3 seconds per slide
    storageKey: 'enkoGraduationSlideIndex', // localStorage key
};

let currentSlideIndex = 0;
let slides = [];
let autoAdvanceInterval = null;
let isPaused = false;

// Main initialization
document.addEventListener('DOMContentLoaded', async () => {
    try {
        const students = await loadStudents();
        slides = buildSlideSequence(students);
        renderAllSlides(slides);
        
        // Load saved slide index or start from 0
        currentSlideIndex = loadSavedSlideIndex();
        
        updateSlideCounter();
        setupControlHandlers();
        startAutoAdvance();
    } catch (error) {
        console.error('Error initializing slideshow:', error);
        showErrorMessage();
    }
});

/**
 * Setup event handlers for control buttons and input
 */
function setupControlHandlers() {
    // Previous button
    const prevBtn = document.getElementById('prev-btn');
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            stopAutoAdvance();
            showSlide(currentSlideIndex - 1);
            if (!isPaused) startAutoAdvance();
        });
    }

    // Next button
    const nextBtn = document.getElementById('next-btn');
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            stopAutoAdvance();
            showSlide(currentSlideIndex + 1);
            if (!isPaused) startAutoAdvance();
        });
    }

    // Slide input field
    const slideInput = document.getElementById('slide-input');
    if (slideInput) {
        // Handle Enter key
        slideInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const slideNum = parseInt(slideInput.value, 10);
                if (slideNum > 0 && slideNum <= slides.length) {
                    stopAutoAdvance();
                    showSlide(slideNum - 1);
                    if (!isPaused) startAutoAdvance();
                } else {
                    alert(`Please enter a number between 1 and ${slides.length}`);
                }
                slideInput.blur();
            }
        });

        // Handle arrow keys for quick navigation
        slideInput.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowUp') {
                e.preventDefault();
                stopAutoAdvance();
                showSlide(currentSlideIndex + 1);
                if (!isPaused) startAutoAdvance();
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                stopAutoAdvance();
                showSlide(currentSlideIndex - 1);
                if (!isPaused) startAutoAdvance();
            }
        });

        // Update input when focused
        slideInput.addEventListener('focus', () => {
            slideInput.select();
        });
    }

    // Restart button
    const restartBtn = document.getElementById('restart-btn');
    if (restartBtn) {
        restartBtn.addEventListener('click', () => {
            stopAutoAdvance();
            isPaused = false;
            showSlide(0);
            startAutoAdvance();
        });
    }

    // Pause button
    const pauseBtn = document.getElementById('pause-btn');
    if (pauseBtn) {
        pauseBtn.addEventListener('click', () => {
            stopAutoAdvance();
            isPaused = true;
        });
    }

    // Start button
    const startBtn = document.getElementById('start-btn');
    if (startBtn) {
        startBtn.addEventListener('click', () => {
            stopAutoAdvance();
            isPaused = false;
            startAutoAdvance();
        });
    }
}

/**
 * Load saved slide index from localStorage
 */
function loadSavedSlideIndex() {
    const saved = localStorage.getItem(CONFIG.storageKey);
    if (saved !== null) {
        const index = parseInt(saved, 10);
        // Ensure the index is valid
        if (index >= 0 && index < slides.length) {
            console.log(`Resuming from slide ${index + 1}`);
            return index;
        }
    }
    return 0; // Default to first slide
}

/**
 * Save current slide index to localStorage
 */
function saveSavedSlideIndex(index) {
    localStorage.setItem(CONFIG.storageKey, index.toString());
}

/**
 * Load students from collection.json
 */
async function loadStudents() {
    const response = await fetch('collection.json');
    if (!response.ok) {
        throw new Error(`Failed to load collection.json: ${response.statusText}`);
    }
    return await response.json();
}

/**
 * Build the slide sequence: intro → name → before → after (repeat for each student)
 */
function buildSlideSequence(students) {
    const slideList = [];

    // Add title/intro slide
    slideList.push({
        type: 'title',
        content: {
            title: 'Enko Bonanjo Graduation Display',
            subtitle: 'Celebrating our graduating class of 2026'
        }
    });

    // Add slides for each student
    students.forEach((student) => {
        // Name slide
        slideList.push({
            type: 'name',
            content: {
                name: student.Name,
                classYear: 'Class of 2026'
            }
        });

        // Before image slide
        slideList.push({
            type: 'image',
            content: {
                url: student.Before,
                label: 'Before',
                studentName: student.Name,
                labelClass: 'before'
            }
        });

        // After image slide
        slideList.push({
            type: 'image',
            content: {
                url: student.After,
                label: 'After',
                studentName: student.Name,
                labelClass: 'after'
            }
        });
    });

    return slideList;
}

/**
 * Render all slides to the DOM
 */
function renderAllSlides(slideList) {
    const wrapper = document.getElementById('slides-wrapper');
    wrapper.innerHTML = ''; // Clear existing slides

    slideList.forEach((slide, index) => {
        const slideEl = createSlideElement(slide, index);
        wrapper.appendChild(slideEl);
    });

    // Set total slides counter
    document.getElementById('total-slides').textContent = slideList.length;
    
    // Update input max value
    const slideInput = document.getElementById('slide-input');
    if (slideInput) {
        slideInput.max = slideList.length;
    }
}

/**
 * Create a single slide element based on type
 */
function createSlideElement(slide, index) {
    const slideEl = document.createElement('div');
    slideEl.className = `slide ${slide.type}-slide`;
    slideEl.setAttribute('data-slide-index', index);

    if (slide.type === 'title') {
        slideEl.innerHTML = `
            <div>
                <h1>${slide.content.title}</h1>
                <p>${slide.content.subtitle}</p>
            </div>
        `;
    } else if (slide.type === 'name') {
        slideEl.innerHTML = `
            <div>
                <h2>${slide.content.name}</h2>
                <p class="class-year">${slide.content.classYear}</p>
            </div>
        `;
    } else if (slide.type === 'image') {
        const isBefore = slide.content.labelClass === 'before';
        slideEl.classList.add(isBefore ? 'before-slide' : 'after-slide');

        slideEl.innerHTML = `
            <div class="slide-bg-texture"></div>
            <div class="deco-wave deco-wave-top">
                <svg viewBox="0 0 1440 100" preserveAspectRatio="none">
                    <path d="M0,50 C360,100 720,0 1440,50 L1440,0 L0,0 Z" />
                </svg>
            </div>
            <div class="deco-wave deco-wave-bottom">
                <svg viewBox="0 0 1440 100" preserveAspectRatio="none">
                    <path d="M0,50 C360,0 720,100 1440,50 L1440,100 L0,100 Z" />
                </svg>
            </div>
            <div class="deco-shapes">
                <span class="shape shape-1"></span>
                <span class="shape shape-2"></span>
                <span class="shape shape-3"></span>
            </div>
            <img src="${slide.content.url}" alt="${slide.content.studentName} - ${slide.content.label}" loading="lazy">
            <span class="frame-corner corner-tl"></span>
            <span class="frame-corner corner-tr"></span>
            <span class="frame-corner corner-bl"></span>
            <span class="frame-corner corner-br"></span>
            <div class="image-label ${slide.content.labelClass}">${slide.content.label}</div>
            <span class="accent-dot"></span>
        `;
    }

    return slideEl;
}

/**
 * Show a specific slide
 */
function showSlide(index) {
    // Clamp index to valid range
    if (index < 0) index = slides.length - 1;
    if (index >= slides.length) index = 0;

    currentSlideIndex = index;

    // Remove active class from all slides
    document.querySelectorAll('.slide').forEach(slide => {
        slide.classList.remove('active');
    });

    // Add active class to current slide
    const currentSlide = document.querySelector(`[data-slide-index="${index}"]`);
    if (currentSlide) {
        currentSlide.classList.add('active');
    }

    updateSlideCounter();
    saveSavedSlideIndex(index); // Save after changing slide
}

/**
 * Update the slide counter display
 */
function updateSlideCounter() {
    const slideInput = document.getElementById('slide-input');
    if (slideInput) {
        slideInput.value = currentSlideIndex + 1;
    }
}

/**
 * Start automatic slide advancement
 */
function startAutoAdvance() {
    // Show first slide (or resumed slide)
    showSlide(currentSlideIndex);

    autoAdvanceInterval = setInterval(() => {
        showSlide(currentSlideIndex + 1);
    }, CONFIG.slideDuration);
}

/**
 * Stop automatic slide advancement
 */
function stopAutoAdvance() {
    if (autoAdvanceInterval) {
        clearInterval(autoAdvanceInterval);
        autoAdvanceInterval = null;
    }
}

/**
 * Keyboard navigation (optional)
 */
document.addEventListener('keydown', (e) => {
    const slideInput = document.getElementById('slide-input');
    
    // Don't interfere with input field navigation
    if (document.activeElement === slideInput) {
        return;
    }

    if (e.key === 'ArrowRight') {
        stopAutoAdvance();
        showSlide(currentSlideIndex + 1);
        if (!isPaused) startAutoAdvance();
    } else if (e.key === 'ArrowLeft') {
        stopAutoAdvance();
        showSlide(currentSlideIndex - 1);
        if (!isPaused) startAutoAdvance();
    } else if (e.key === 'p' || e.key === 'P') {
        stopAutoAdvance();
        isPaused = true;
    } else if (e.key === 's' || e.key === 'S') {
        stopAutoAdvance();
        isPaused = false;
        startAutoAdvance();
    } else if (e.key === 'r' || e.key === 'R') {
        stopAutoAdvance();
        isPaused = false;
        showSlide(0);
        startAutoAdvance();
    }
});

/**
 * Show error message if initialization fails
 */
function showErrorMessage() {
    const wrapper = document.getElementById('slides-wrapper');
    const slideEl = document.createElement('div');
    slideEl.className = 'slide title-slide';
    slideEl.innerHTML = `
        <div>
            <h1>Unable to load slideshow</h1>
            <p>Please make sure collection.json is in the same directory as index.html</p>
        </div>
    `;
    wrapper.appendChild(slideEl);
    showSlide(0);
}

/**
 * Preload images for smoother transitions
 */
function preloadImage(src) {
    const img = new Image();
    img.src = src;
    return img;
}

// Preload all student images on page load
document.addEventListener('DOMContentLoaded', async () => {
    try {
        const students = await loadStudents();
        students.forEach(student => {
            preloadImage(student.Before);
            preloadImage(student.After);
        });
    } catch (error) {
        console.warn('Could not preload images:', error);
    }
});
