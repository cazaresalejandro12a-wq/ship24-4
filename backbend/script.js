// Set current year in footer
document.getElementById('year').textContent = new Date().getFullYear();

// Mobile menu toggle
const navToggle = document.querySelector('.nav__toggle');
const navLinks = document.querySelector('.nav__links');

if (navToggle) {
    navToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
    });
}

// Close mobile menu when clicking on a nav link
document.querySelectorAll('.nav__links a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active');
    });
});

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            window.scrollTo({
                top: targetElement.offsetTop - 80, // Adjust for fixed header
                behavior: 'smooth'
            });
        }
    });
});

// Add animation on scroll
const animateOnScroll = () => {
    const elements = document.querySelectorAll('.section, .project-card, .about__content > *');
    
    elements.forEach(element => {
        const elementTop = element.getBoundingClientRect().top;
        const windowHeight = window.innerHeight;
        
        if (elementTop < windowHeight - 100) {
            element.classList.add('animate-fade-in');
        }
    });
};

// Initial check for elements in viewport
window.addEventListener('load', animateOnScroll);
window.addEventListener('scroll', animateOnScroll);

// Form submission handling (Quote form)
const quoteForm = document.getElementById('quote-form');
if (quoteForm) {
    quoteForm.addEventListener('submit', function(e) {
        const data = new FormData(this);
        const payload = {};
        data.forEach((value, key) => (payload[key] = value));

        // Basic validations
        const numberFields = ['weight', 'length', 'width', 'height'];
        for (const f of numberFields) {
            const num = parseFloat(payload[f]);
            if (isNaN(num) || num <= 0) {
                e.preventDefault();
                alert(`Please enter a valid ${f}.`);
                return;
            }
        }

        if (!payload.origin || !payload.destination) {
            e.preventDefault();
            alert('Please provide both origin and destination.');
            return;
        }

        if (!payload.readyDate) {
            e.preventDefault();
            alert('Please select a ready date.');
            return;
        }

        const ready = new Date(payload.readyDate);
        const today = new Date();
        today.setHours(0,0,0,0);
        if (ready < today) {
            e.preventDefault();
            alert('Ready date cannot be in the past.');
            return;
        }

        // Derived values (for debugging/logging only)
        const volumetricWeight = (parseFloat(payload.length) * parseFloat(payload.width) * parseFloat(payload.height)) / 5000; // cm to kg (air approx)
        payload.volumetricWeightKg = parseFloat(volumetricWeight.toFixed(2));
        console.log('Quote request prepared:', payload);
        // Allow form to submit to Netlify (no preventDefault on success)
    });
}

// Tracking form logic (backend-aware with mock fallback)
const trackingForm = document.getElementById('tracking-form');
const trackingResult = document.getElementById('tracking-result');

if (trackingForm && trackingResult) {
    trackingForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const tn = document.getElementById('trackingNumber').value.trim();
        if (!tn) return;

        const API = window.SHIP24_API_BASE;
        const useBackend = typeof API === 'string' && API.length > 0;

        const render = (data) => {
            const statuses = {
                'Label Created': 'muted',
                'Picked Up': 'info',
                'In Transit': 'info',
                'Arrived at Hub': 'info',
                'Out for Delivery': 'warning',
                'Delivered': 'success'
            };
            const badge = statuses[data.status] || 'info';
            const events = (data.events || []).slice().reverse();
            trackingResult.innerHTML = `
                <div class="card">
                    <div class="tracking-summary">
                        <div class="summary-item">
                            <div class="summary-label">Tracking #</div>
                            <div class="summary-value">${data.trackingNumber}</div>
                        </div>
                        <div class="summary-item">
                            <div class="summary-label">Origin</div>
                            <div class="summary-value">${data.origin || '-'}</div>
                        </div>
                        <div class="summary-item">
                            <div class="summary-label">Destination</div>
                            <div class="summary-value">${data.destination || '-'}</div>
                        </div>
                        <div class="summary-item">
                            <div class="summary-label">Service</div>
                            <div class="summary-value">${data.service || '-'}</div>
                        </div>
                        <div class="summary-item">
                            <div class="summary-label">Status</div>
                            <div class="summary-value"><span class="badge ${badge}">${data.status}</span></div>
                        </div>
                        <div class="summary-item">
                            <div class="summary-label">ETA</div>
                            <div class="summary-value">${data.eta || '-'}</div>
                        </div>
                    </div>
                    <div class="timeline">
                        ${events.map(ev => `
                            <div class="timeline-item">
                                <div class="time">${new Date(ev.time).toLocaleString()}</div>
                                <div>${ev.text} ${ev.code ? `<span class=\"badge muted\">${ev.code}</span>` : ''}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
            trackingResult.scrollIntoView({ behavior: 'smooth', block: 'start' });
        };

        const renderNotFound = () => {
            trackingResult.innerHTML = `
                <div class="card">
                    <div class="summary-item"><div class="summary-label">Tracking #</div><div class="summary-value">${tn}</div></div>
                    <p class="mt-4">No tracking found. If you just created this shipment, please try again in a moment.</p>
                </div>
            `;
        };

        const renderMock = () => {
            // Simple mock data generator based on hash of tracking number
            const statuses = [
                { label: 'Label Created', badge: 'muted' },
                { label: 'Picked Up', badge: 'info' },
                { label: 'In Transit', badge: 'info' },
                { label: 'Arrived at Hub', badge: 'info' },
                { label: 'Out for Delivery', badge: 'warning' },
                { label: 'Delivered', badge: 'success' }
            ];
            let hash = 0;
            for (let i = 0; i < tn.length; i++) hash = (hash * 31 + tn.charCodeAt(i)) >>> 0;
            const delivered = (hash % 5) === 0;
            const lastIndex = delivered ? statuses.length - 1 : (hash % (statuses.length - 1));
            const origin = ['Shenzhen, CN','Warsaw, PL','Istanbul, TR','Los Angeles, US','Dubai, AE'][hash % 5];
            const destination = ['Berlin, DE','Paris, FR','Madrid, ES','London, UK','New York, US'][(hash >> 3) % 5];
            const service = ['Express','Standard','Economy'][(hash >> 5) % 3];
            const now = new Date();
            const events = [];
            for (let i = 0; i <= lastIndex; i++) {
                const dt = new Date(now.getTime() - (lastIndex - i) * 12 * 3600 * 1000);
                events.push({ time: dt.toISOString(), text: statuses[i].label, code: statuses[i].badge.toUpperCase() });
            }
            const data = {
                trackingNumber: tn,
                origin,
                destination,
                service,
                status: statuses[lastIndex].label,
                eta: delivered ? 'Delivered' : new Date(now.getTime() + (1 + (hash % 7)) * 24 * 3600 * 1000).toDateString(),
                events
            };
            render(data);
        };

        if (useBackend) {
            fetch(`${API}/api/track/${encodeURIComponent(tn)}`)
                .then(async (r) => {
                    if (r.ok) return r.json();
                    if (r.status === 404) {
                        renderNotFound();
                        return null;
                    }
                    throw new Error('Network error');
                })
                .then((data) => {
                    if (data) render(data);
                })
                .catch(() => {
                    renderMock();
                });
        } else {
            renderMock();
        }
    });
}

// Add hover effect to project cards
document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-10px)';
        this.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)';
    });
    
    card.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0)';
        this.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)';
    });
});

// Add active class to current section in navigation
const sections = document.querySelectorAll('section');
const navItems = document.querySelectorAll('.nav__links a');

window.addEventListener('scroll', () => {
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        
        if (pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });
    
    navItems.forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('href').substring(1) === current) {
            item.classList.add('active');
        }
    });
});

// Add loading animation
window.addEventListener('load', () => {
    document.body.classList.add('loaded');
});

// Help Bot toggle
(() => {
    const panel = document.getElementById('helpbot');
    const toggle = document.querySelector('.helpbot-toggle');
    const closeBtn = document.querySelector('.helpbot__close');
    if (!panel || !toggle || !closeBtn) return;
    toggle.addEventListener('click', () => {
        panel.classList.toggle('open');
    });
    closeBtn.addEventListener('click', () => {
        panel.classList.remove('open');
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') panel.classList.remove('open');
    });
})();
