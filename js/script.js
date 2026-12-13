document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Contact form service: keep the existing EmailJS keys and field names.
    const EMAILJS_PUBLIC_KEY = 'lFDGTojGi4gndClgW';
    const EMAILJS_SERVICE_ID = 'service_6tdhyec';
    const EMAILJS_TEMPLATE_ID = 'template_sff1c6i';
    if (window.emailjs && typeof window.emailjs.init === 'function') {
        window.emailjs.init(EMAILJS_PUBLIC_KEY);
    }

    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = [...document.querySelectorAll('.nav-link')];
    const scrollProgress = document.getElementById('scrollProgress');
    const backToTop = document.getElementById('backToTop');
    const toast = document.getElementById('toast');

    function closeMenu() {
        navToggle?.classList.remove('active');
        navMenu?.classList.remove('active');
        document.body.classList.remove('menu-open');
        navToggle?.setAttribute('aria-expanded', 'false');
    }

    navToggle?.addEventListener('click', () => {
        const isOpen = navMenu?.classList.toggle('active') ?? false;
        navToggle.classList.toggle('active', isOpen);
        navToggle.setAttribute('aria-expanded', String(isOpen));
        document.body.classList.toggle('menu-open', isOpen);
    });

    navLinks.forEach(link => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeMenu();
    });

    // One scroll handler updates the nav, active section, progress bar and back-to-top control.
    const sections = [...document.querySelectorAll('main section[id]')];
    let scrollTicking = false;
    function updateScrollUI() {
        const scrollY = window.scrollY;
        const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollableHeight > 0 ? (scrollY / scrollableHeight) * 100 : 0;

        navbar?.classList.toggle('scrolled', scrollY > 28);
        if (scrollProgress) scrollProgress.style.width = `${Math.min(100, Math.max(0, progress))}%`;
        backToTop?.classList.toggle('visible', scrollY > 520);

        const activeSection = sections.reduce((current, section) => {
            return section.getBoundingClientRect().top <= 150 ? section : current;
        }, sections[0]);
        if (activeSection) {
            navLinks.forEach(link => {
                link.classList.toggle('active', link.dataset.section === activeSection.id);
            });
        }
        scrollTicking = false;
    }

    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            window.requestAnimationFrame(updateScrollUI);
            scrollTicking = true;
        }
    }, { passive: true });
    updateScrollUI();

    backToTop?.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });

    // A restrained role rotator; no glitch or scramble effects.
    const typingElement = document.getElementById('typing-text');
    const roles = [
        'Software Developer',
        'Cybersecurity Enthusiast',
        'Backend Developer',
        'Linux Enthusiast',
        'Problem Solver'
    ];
    if (typingElement) {
        if (prefersReducedMotion) {
            typingElement.textContent = roles[0];
        } else {
            let roleIndex = 0;
            let characterIndex = 0;
            let deleting = false;
            let timer = null;

            const typeNext = () => {
                const currentRole = roles[roleIndex];
                characterIndex += deleting ? -1 : 1;
                typingElement.textContent = currentRole.slice(0, characterIndex);

                let delay = deleting ? 42 : 78;
                if (!deleting && characterIndex >= currentRole.length) {
                    deleting = true;
                    delay = 1700;
                } else if (deleting && characterIndex <= 0) {
                    deleting = false;
                    roleIndex = (roleIndex + 1) % roles.length;
                    delay = 350;
                }
                timer = window.setTimeout(typeNext, delay);
            };

            timer = window.setTimeout(typeNext, 650);
        }
    }

    // Reveal elements only as they enter the viewport.
    const revealTargets = document.querySelectorAll('.about-card, .tech-card, .project-card, .learning-step, .contact-method');
    if ('IntersectionObserver' in window && !prefersReducedMotion) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

        revealTargets.forEach(element => {
            element.classList.add('reveal-on-scroll');
            revealObserver.observe(element);
        });
    }

    document.getElementById('currentYear')?.replaceChildren(String(new Date().getFullYear()));

    function showToast(message, type = 'success') {
        if (!toast) return;
        const toastMessage = toast.querySelector('.toast-message');
        const toastIcon = toast.querySelector('.toast-icon');
        if (!toastMessage || !toastIcon) return;

        toastMessage.textContent = message;
        toastIcon.className = type === 'success'
            ? 'toast-icon fas fa-check-circle'
            : 'toast-icon fas fa-exclamation-circle';
        toastIcon.style.color = type === 'success' ? '#61c69a' : '#e58b8b';
        toast.classList.add('show');
        window.setTimeout(() => toast.classList.remove('show'), 4200);
    }

    // Preserve the existing EmailJS contact flow and provide a useful fallback if it is unavailable.
    const contactForm = document.getElementById('contactForm');
    contactForm?.addEventListener('submit', async event => {
        event.preventDefault();
        if (!contactForm.reportValidity()) return;

        if (!window.emailjs || typeof window.emailjs.sendForm !== 'function') {
            showToast('The message service is unavailable. Please email me directly.', 'error');
            return;
        }

        const submitButton = contactForm.querySelector('button[type="submit"]');
        if (!submitButton) return;
        const originalMarkup = submitButton.innerHTML;
        submitButton.disabled = true;
        submitButton.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i><span>Sending…</span>';

        try {
            await window.emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, contactForm);
            showToast('Your message has been sent. Thank you for reaching out!', 'success');
            contactForm.reset();
        } catch (error) {
            console.error('Contact form submission failed:', error);
            showToast('Your message could not be sent. Please try again or email me directly.', 'error');
        } finally {
            submitButton.disabled = false;
            submitButton.innerHTML = originalMarkup;
        }
    });

    window.addEventListener('online', () => showToast('You are back online.', 'success'));
    window.addEventListener('offline', () => showToast('You are offline. Some live information may not load.', 'error'));

    // Live public GitHub profile information. Dynamic API values are inserted as text nodes.
    const githubUsername = 'RoyalRohan';
    const githubAvatar = document.getElementById('githubAvatar');
    const githubName = document.getElementById('githubName');
    const githubBio = document.getElementById('githubBio');
    const githubMetrics = document.getElementById('githubMetrics');
    const githubEvents = document.getElementById('githubEvents');
    const eventMeta = {
        PushEvent: ['fa-code-commit', 'Pushed code to'],
        CreateEvent: ['fa-plus', 'Created in'],
        PullRequestEvent: ['fa-code-pull-request', 'Updated a pull request in'],
        IssuesEvent: ['fa-circle-dot', 'Updated an issue in'],
        ReleaseEvent: ['fa-tag', 'Published a release in'],
        ForkEvent: ['fa-code-fork', 'Forked'],
        WatchEvent: ['fa-star', 'Starred']
    };

    function setMetric(name, value) {
        const node = githubMetrics?.querySelector(`[data-github="${name}"]`);
        if (!node) return;
        node.textContent = Number(value).toLocaleString();
        node.classList.remove('skeleton');
    }

    function relativeTime(value) {
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return 'Recent activity';
        const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
        if (seconds < 60) return 'Just now';
        if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
        if (seconds < 2592000) return `${Math.floor(seconds / 86400)} days ago`;
        return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    }

    function renderEvents(events) {
        if (!githubEvents) return;
        githubEvents.replaceChildren();
        const supported = events.filter(item => eventMeta[item.type]).slice(0, 5);

        if (!supported.length) {
            const message = document.createElement('p');
            message.className = 'github-error';
            message.textContent = 'No recent public activity is available. Visit the profile to see the full contribution history.';
            githubEvents.append(message);
            return;
        }

        supported.forEach(item => {
            const repo = typeof item.repo?.name === 'string' ? item.repo.name : `${githubUsername}/repositories`;
            const [iconName, label] = eventMeta[item.type];
            const article = document.createElement('div');
            article.className = 'github-event';

            const icon = document.createElement('div');
            icon.className = 'github-event-icon';
            const iconElement = document.createElement('i');
            iconElement.className = `fas ${iconName}`;
            iconElement.setAttribute('aria-hidden', 'true');
            icon.append(iconElement);

            const copy = document.createElement('div');
            copy.className = 'github-event-copy';
            const title = document.createElement('strong');
            const detail = document.createElement('span');
            const commitCount = item.type === 'PushEvent'
                ? Number(item.payload?.size || item.payload?.commits?.length || 0)
                : 0;
            title.textContent = `${label} ${repo}${commitCount ? ` · ${commitCount} commit${commitCount === 1 ? '' : 's'}` : ''}`;
            detail.textContent = relativeTime(item.created_at);
            copy.append(title, detail);

            const link = document.createElement('a');
            link.href = `https://github.com/${repo}`;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.setAttribute('aria-label', `Open ${repo} on GitHub`);
            const externalIcon = document.createElement('i');
            externalIcon.className = 'fas fa-arrow-up-right-from-square';
            externalIcon.setAttribute('aria-hidden', 'true');
            link.append(externalIcon);

            article.append(icon, copy, link);
            githubEvents.append(article);
        });
    }

    async function loadGithubProfile() {
        if (!githubMetrics) return;
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 10000);
        const headers = { Accept: 'application/vnd.github+json' };

        try {
            const [profileResponse, reposResponse, eventsResponse] = await Promise.all([
                fetch(`https://api.github.com/users/${githubUsername}`, { headers, signal: controller.signal }),
                fetch(`https://api.github.com/users/${githubUsername}/repos?per_page=100&sort=updated`, { headers, signal: controller.signal }),
                fetch(`https://api.github.com/users/${githubUsername}/events/public?per_page=20`, { headers, signal: controller.signal })
            ]);

            if (!profileResponse.ok) throw new Error(`GitHub profile request failed (${profileResponse.status})`);
            const profile = await profileResponse.json();
            const repos = reposResponse.ok ? await reposResponse.json() : [];
            const events = eventsResponse.ok ? await eventsResponse.json() : [];

            if (githubAvatar && profile.avatar_url) githubAvatar.src = profile.avatar_url;
            if (githubName) githubName.textContent = profile.name || profile.login || githubUsername;
            if (githubBio) githubBio.textContent = profile.bio || 'Software developer and cybersecurity enthusiast from Nepal.';

            setMetric('repos', profile.public_repos ?? repos.length ?? 0);
            setMetric('followers', profile.followers ?? 0);
            setMetric('following', profile.following ?? 0);
            const totalStars = Array.isArray(repos)
                ? repos.reduce((total, repo) => total + Number(repo.stargazers_count || 0), 0)
                : 0;
            setMetric('stars', totalStars);
            renderEvents(Array.isArray(events) ? events : []);
        } catch (error) {
            console.warn('GitHub public profile data is currently unavailable:', error);
            githubMetrics.querySelectorAll('.github-metric-value').forEach(node => {
                node.classList.remove('skeleton');
                node.textContent = '—';
            });
            if (githubBio) githubBio.textContent = 'Live profile details are temporarily unavailable. You can still visit the public GitHub profile.';
            if (githubEvents) {
                const fallback = document.createElement('div');
                fallback.className = 'github-error';
                fallback.textContent = 'Recent activity could not be loaded right now. The GitHub profile link remains available above.';
                githubEvents.replaceChildren(fallback);
            }
        } finally {
            window.clearTimeout(timeout);
        }
    }

    loadGithubProfile();
});
