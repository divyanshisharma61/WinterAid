
document.addEventListener('DOMContentLoaded', () => {

    const API = 'http://localhost:4000/api';

    // =====================================
    // 1. CONTACT FORM - BACKEND CONNECTION
    // =====================================

    const contactForm = document.getElementById('landing-contact-form');
    const successPill = document.getElementById('form-success-pill');

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const name = document.getElementById('contact-name').value.trim();
            const email = document.getElementById('contact-email').value.trim();
            const topic = document.getElementById('contact-topic').value;
            const location = document.getElementById('contact-location').value.trim();
            const message = document.getElementById('contact-message').value.trim();

            if (!name || !email || !message) {
                alert('Please fill in your name, email and message.');
                return;
            }

            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerText;

            submitBtn.disabled = true;
            submitBtn.innerText = 'Sending...';

            try {
                const response = await fetch(`${API}/inquiries`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        name,
                        email,
                        topic,
                        location,
                        message
                    })
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Unable to send message.');
                }

                alert(data.message);

                if (successPill) {
                    successPill.removeAttribute('hidden');
                }

                contactForm.reset();

            } catch (error) {
                alert(error.message);
                console.error('Contact form error:', error);

            } finally {
                submitBtn.disabled = false;
                submitBtn.innerText = originalText;
            }
        });
    }


    // =====================================
    // 2. SMOOTH SCROLLING
    // =====================================

    document.querySelectorAll('a[href^="#"]').forEach((link) => {

        link.addEventListener('click', (e) => {

            const targetId = link.getAttribute('href');

            if (targetId === '#' || targetId === '#find-help') return;

            const targetSection = document.querySelector(targetId);

            if (targetSection) {
                e.preventDefault();

                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });


    // =====================================
    // 3. HERO BUTTONS
    // =====================================

    const donateBtn = document.querySelector(
        '[data-component-id="button-with-icon"]'
    );

    const helpBtn = document.querySelector(
        '[data-component-id="button-secondary"]'
    );

    const topicSelect = document.getElementById('contact-topic');
    const donateSection = document.getElementById('donate');

    if (donateBtn && donateSection && topicSelect) {

        donateBtn.addEventListener('click', () => {

            topicSelect.value = 'Donate winter items';

            donateSection.scrollIntoView({
                behavior: 'smooth'
            });

            document.getElementById('contact-name')?.focus();
        });
    }

    if (helpBtn && donateSection && topicSelect) {

        helpBtn.addEventListener('click', () => {

            topicSelect.value = 'Request winter supplies for a shelter';

            donateSection.scrollIntoView({
                behavior: 'smooth'
            });

            document.getElementById('contact-name')?.focus();
        });
    }


    // =====================================
    // 4. ROLE CARDS
    // =====================================

    document.querySelectorAll('.role-card').forEach((card) => {

        card.addEventListener('click', () => {

            const title = card.querySelector('.role-title')
                ?.textContent.trim();

            if (!topicSelect || !donateSection) return;

            if (title === 'Donors') {
                topicSelect.value = 'Donate winter items';

            } else if (title === 'Volunteers') {
                topicSelect.value = 'Volunteer for local pickups';

            } else if (title === 'Organisations') {
                topicSelect.value = 'Request winter supplies for a shelter';
            }

            donateSection.scrollIntoView({
                behavior: 'smooth'
            });

            document.getElementById('contact-name')?.focus();
        });
    });



    // =====================================
    // 5. LOGIN AND SIGNUP MODAL + BACKEND
    // =====================================


const pageButtons = [...document.querySelectorAll('button')]
    .filter(button => !button.closest('#auth-modal'));

const loginButtons = pageButtons.filter(button =>
    /^login$/i.test(button.innerText.trim())
);

const signupButtons = pageButtons.filter(button =>
    /^sign\s*up$/i.test(button.innerText.trim())
);


    const authModal = document.getElementById('auth-modal');
    const authTitle = document.getElementById('auth-modal-title');
    const authName = document.getElementById('auth-name');
    const authEmail = document.getElementById('auth-email');
    const authPassword = document.getElementById('auth-password');
    const authForm = document.getElementById('auth-form');
    const authClose = document.getElementById('auth-close-btn');
    const authSubmit = document.getElementById('auth-submit-btn');

    let mode = 'login';

    function openModal(type) {

        if (!authModal || !authForm) {
            console.error('Authentication modal not found!');
            return;
        }

        mode = type;

        authForm.reset();

        authTitle.textContent =
            mode === 'signup'
                ? 'Create a WinterAid Account'
                : 'Login to WinterAid';

        authSubmit.textContent =
            mode === 'signup' ? 'Sign Up' : 'Login';

        authName.hidden = mode !== 'signup';
        authName.required = mode === 'signup';

        authModal.hidden = false;

        console.log('Modal opened:', mode);
    }


loginButtons.forEach(button => {
    button.addEventListener('click', (e) => {
        e.preventDefault();
        openModal('login');
    });
});

signupButtons.forEach(button => {
    button.addEventListener('click', (e) => {
        e.preventDefault();
        openModal('signup');
    });
});


    authClose?.addEventListener('click', () => {
        authModal.hidden = true;
    });

    // Signup and login API
    authForm?.addEventListener('submit', async (e) => {

        e.preventDefault();

        const userData = {
            email: authEmail.value.trim(),
            password: authPassword.value
        };

        if (mode === 'signup') {
            userData.name = authName.value.trim();
        }

        authSubmit.disabled = true;
        authSubmit.textContent = 'Please wait...';

        try {

            const response = await fetch(
                `http://localhost:4000/api/auth/${mode === 'signup' ? 'register' : 'login'}`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(userData)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Something went wrong.');
            }

            alert(`${data.message}\nWelcome, ${data.user.name}!`);

            console.log('User:', data.user);

            authModal.hidden = true;
            authForm.reset();

        } catch (error) {

            alert(error.message);
            console.error('Authentication error:', error);

        } finally {

            authSubmit.disabled = false;

            authSubmit.textContent =
                mode === 'signup' ? 'Sign Up' : 'Login';
        }
    });

});

