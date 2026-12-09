const menuButton = document.querySelector('.menu-button');
const navigation = document.querySelector('.navigation');

menuButton.addEventListener('click', () => {
  const open = navigation.classList.toggle('is-open');
  menuButton.setAttribute('aria-expanded', String(open));
});

navigation.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navigation.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
  });
});

const weddingDate = new Date('2027-07-31T14:30:00+02:00').getTime();
const fields = {
  days: document.querySelector('#days'),
  hours: document.querySelector('#hours'),
  minutes: document.querySelector('#minutes'),
  seconds: document.querySelector('#seconds')
};

function pad(value, length = 2) {
  return String(value).padStart(length, '0');
}

function updateCountdown() {
  const remaining = Math.max(0, weddingDate - Date.now());
  fields.days.textContent = pad(Math.floor(remaining / 86400000), 3);
  fields.hours.textContent = pad(Math.floor(remaining / 3600000) % 24);
  fields.minutes.textContent = pad(Math.floor(remaining / 60000) % 60);
  fields.seconds.textContent = pad(Math.floor(remaining / 1000) % 60);
}

updateCountdown();
setInterval(updateCountdown, 1000);

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));

const rsvp = document.querySelector('#rsvp-form');
const submitRsvp = rsvp.querySelector('button[type="submit"]');
const rsvpError = document.querySelector('#rsvp-error');

rsvp.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (submitRsvp.disabled) return;
  submitRsvp.disabled = true;
  submitRsvp.textContent = 'Skickar…';
  rsvpError.hidden = true;
  try {
    const response = await fetch('/osa/svar', {
      method: 'POST',
      body: new URLSearchParams(new FormData(rsvp))
    });
    const outcome = await response.json();
    if (outcome.useGoogle) {
      rsvpError.textContent = 'Ditt svar har inte skickats. Försök igen lite senare.';
      rsvpError.hidden = false;
      return;
    }
    if (!response.ok || !outcome.accepted) {
      throw new Error('Unconfirmed RSVP');
    }
    rsvp.reset();
    rsvp.hidden = true;
    document.querySelector('#rsvp-intro').hidden = true;
    const thanks = document.querySelector('#rsvp-thanks');
    thanks.hidden = false;
    thanks.querySelector('h2').focus();
  } catch {
    rsvpError.textContent = 'Vi kunde inte bekräfta ditt svar. Hör gärna av dig till oss om du är osäker på om det kom fram.';
    rsvpError.hidden = false;
  } finally {
    submitRsvp.disabled = false;
    submitRsvp.textContent = 'Skicka svar';
  }
});
