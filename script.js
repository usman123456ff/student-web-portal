/**
 * Student Portal — Main Script
 * Handles: form validation, navigation, localStorage, datetime
 */

/* ======================================================
   UTILITY HELPERS
   ====================================================== */

/**
 * Mark a field as invalid with a message
 */
function setInvalid(field, message) {
  field.classList.remove('is-valid');
  field.classList.add('is-invalid');
  const fb = field.nextElementSibling;
  if (fb && fb.classList.contains('invalid-feedback')) {
    fb.textContent = message;
  }
}

/**
 * Mark a field as valid
 */
function setValid(field) {
  field.classList.remove('is-invalid');
  field.classList.add('is-valid');
}

/**
 * Clear validation state
 */
function clearState(field) {
  field.classList.remove('is-invalid', 'is-valid');
}

/**
 * Email regex validation
 */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Get stored student name (from localStorage or URL param)
 */
function getStudentName() {
  // First check URL param, then localStorage
  const params = new URLSearchParams(window.location.search);
  const paramName = params.get('name');
  if (paramName) {
    localStorage.setItem('sp_student_name', paramName);
    return decodeURIComponent(paramName);
  }
  return localStorage.getItem('sp_student_name') || 'Student';
}

/* ======================================================
   ACTIVE NAV LINK HIGHLIGHTER
   ====================================================== */
function highlightActiveNav() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar-nav .nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage) {
      link.classList.add('active');
    }
  });
}

/* ======================================================
   REGISTRATION PAGE
   ====================================================== */
function initRegistration() {
  const form = document.getElementById('registration-form');
  if (!form) return;

  const nameEl     = document.getElementById('reg-name');
  const emailEl    = document.getElementById('reg-email');
  const passEl     = document.getElementById('reg-password');
  const confirmEl  = document.getElementById('reg-confirm');
  const ageEl      = document.getElementById('reg-age');
  const genderEl   = document.getElementById('reg-gender');

  // Live validation on blur
  nameEl.addEventListener('blur', () => validateName(nameEl));
  emailEl.addEventListener('blur', () => validateEmail(emailEl));
  passEl.addEventListener('blur', () => validatePassword(passEl));
  confirmEl.addEventListener('blur', () => validateConfirm(passEl, confirmEl));
  ageEl.addEventListener('blur', () => validateAge(ageEl));
  genderEl.addEventListener('blur', () => validateGender(genderEl));

  // Clear on input
  [nameEl, emailEl, passEl, confirmEl, ageEl, genderEl].forEach(el => {
    el.addEventListener('input', () => clearState(el));
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const checks = [
      validateName(nameEl),
      validateEmail(emailEl),
      validatePassword(passEl),
      validateConfirm(passEl, confirmEl),
      validateAge(ageEl),
      validateGender(genderEl),
    ];

    if (checks.every(Boolean)) {
      // Store name and redirect
      const studentName = nameEl.value.trim();
      localStorage.setItem('sp_student_name', studentName);
      localStorage.setItem('sp_student_email', emailEl.value.trim());

      // Brief visual feedback before redirect
      const btn = form.querySelector('button[type="submit"]');
      btn.textContent = 'Registering…';
      btn.disabled = true;

      setTimeout(() => {
        window.location.href = './dashboard.html?name=' + encodeURIComponent(studentName);
      }, 800);
    }
  });

  function validateName(el) {
    if (!el.value.trim()) { setInvalid(el, 'Full name is required.'); return false; }
    if (el.value.trim().length < 2) { setInvalid(el, 'Name must be at least 2 characters.'); return false; }
    setValid(el); return true;
  }

  function validateEmail(el) {
    if (!el.value.trim()) { setInvalid(el, 'Email address is required.'); return false; }
    if (!isValidEmail(el.value)) { setInvalid(el, 'Please enter a valid email address.'); return false; }
    setValid(el); return true;
  }

  function validatePassword(el) {
    if (!el.value) { setInvalid(el, 'Password is required.'); return false; }
    if (el.value.length < 6) { setInvalid(el, 'Password must be at least 6 characters.'); return false; }
    setValid(el); return true;
  }

  function validateConfirm(passEl, confirmEl) {
    if (!confirmEl.value) { setInvalid(confirmEl, 'Please confirm your password.'); return false; }
    if (passEl.value !== confirmEl.value) { setInvalid(confirmEl, 'Passwords do not match.'); return false; }
    setValid(confirmEl); return true;
  }

  function validateAge(el) {
    const age = el.value.trim();
    if (!age) { setInvalid(el, 'Age is required.'); return false; }
    if (!/^\d+$/.test(age)) { setInvalid(el, 'Age must be a numeric value.'); return false; }
    const n = parseInt(age, 10);
    if (n < 10 || n > 100) { setInvalid(el, 'Please enter a valid age (10–100).'); return false; }
    setValid(el); return true;
  }

  function validateGender(el) {
    if (!el.value) { setInvalid(el, 'Please select a gender.'); return false; }
    setValid(el); return true;
  }
}

/* ======================================================
   DASHBOARD PAGE
   ====================================================== */
function initDashboard() {
  // Display student name
  const nameEl = document.getElementById('student-name');
  if (nameEl) {
    nameEl.textContent = getStudentName();
  }

  // Display enrolled courses count if any
  const storedCourses = localStorage.getItem('sp_enrolled_courses');
  const coursesCountEl = document.getElementById('courses-count');
  if (coursesCountEl && storedCourses) {
    const courses = JSON.parse(storedCourses);
    coursesCountEl.textContent = courses.length + ' Course' + (courses.length !== 1 ? 's' : '');
  }

  // Date/time button
  const dtBtn = document.getElementById('show-datetime-btn');
  const dtDisplay = document.getElementById('datetime-display');

  if (dtBtn) {
    dtBtn.addEventListener('click', () => {
      const now = new Date();
      const options = {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
        hour: '2-digit', minute: '2-digit', second: '2-digit',
      };
      const formatted = now.toLocaleDateString('en-US', options);
      if (dtDisplay) {
        dtDisplay.textContent = formatted;
        dtDisplay.style.animation = 'none';
        void dtDisplay.offsetWidth; // reflow
        dtDisplay.style.animation = '';
      } else {
        alert('📅 Current Date & Time:\n' + formatted);
      }
    });
  }

  // Live clock (optional auto update)
  const clockEl = document.getElementById('live-clock');
  if (clockEl) {
    function updateClock() {
      clockEl.textContent = new Date().toLocaleTimeString('en-US');
    }
    updateClock();
    setInterval(updateClock, 1000);
  }
}

/* ======================================================
   COURSES PAGE
   ====================================================== */
function initCourses() {
  const form = document.getElementById('courses-form');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const checkboxes = form.querySelectorAll('input[type="checkbox"]:checked');
    const selected = Array.from(checkboxes).map(cb => cb.value);

    if (selected.length === 0) {
      alert('⚠️ Please select at least one course before submitting.');
      return;
    }

    // Save to localStorage
    localStorage.setItem('sp_enrolled_courses', JSON.stringify(selected));

    // Show selected courses
    const courseList = selected.map((c, i) => `  ${i + 1}. ${c}`).join('\n');
    alert(`✅ Courses Enrolled Successfully!\n\nYou have enrolled in:\n${courseList}\n\nYou can view these from your dashboard.`);
  });
}

/* ======================================================
   FEEDBACK PAGE
   ====================================================== */
function initFeedback() {
  const form = document.getElementById('feedback-form');
  if (!form) return;

  const nameEl    = document.getElementById('fb-name');
  const commentEl = document.getElementById('fb-comment');
  const ratingEl  = document.getElementById('fb-rating');
  const successEl = document.getElementById('feedback-success');

  // Blur validation
  nameEl.addEventListener('blur', () => {
    if (!nameEl.value.trim()) setInvalid(nameEl, 'Your name is required.');
    else setValid(nameEl);
  });

  commentEl.addEventListener('blur', () => {
    if (!commentEl.value.trim()) setInvalid(commentEl, 'Please write a comment.');
    else setValid(commentEl);
  });

  ratingEl.addEventListener('blur', () => {
    if (!ratingEl.value) setInvalid(ratingEl, 'Please select a rating.');
    else setValid(ratingEl);
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    let valid = true;

    if (!nameEl.value.trim()) { setInvalid(nameEl, 'Your name is required.'); valid = false; }
    else setValid(nameEl);

    if (!commentEl.value.trim()) { setInvalid(commentEl, 'Please write a comment.'); valid = false; }
    else setValid(commentEl);

    if (!ratingEl.value) { setInvalid(ratingEl, 'Please select a rating.'); valid = false; }
    else setValid(ratingEl);

    if (!valid) return;

    // Save feedback data
    const feedbackData = {
      name: nameEl.value.trim(),
      comment: commentEl.value.trim(),
      rating: ratingEl.value,
      date: new Date().toISOString(),
    };
    localStorage.setItem('sp_feedback', JSON.stringify(feedbackData));

    // Show success
    if (successEl) {
      successEl.classList.add('show');
      successEl.textContent = `✅ Thank you, ${feedbackData.name}! Your feedback (${feedbackData.rating} ★) has been submitted.`;
    } else {
      alert(`✅ Feedback Submitted!\n\nThank you, ${feedbackData.name}!\nRating: ${feedbackData.rating} Stars\n\nWe appreciate your feedback.`);
    }

    // Reset form
    form.reset();
    form.querySelectorAll('.is-valid, .is-invalid').forEach(el => clearState(el));
  });
}

/* ======================================================
   INIT ON DOM READY
   ====================================================== */
document.addEventListener('DOMContentLoaded', () => {
  highlightActiveNav();
  initRegistration();
  initDashboard();
  initCourses();
  initFeedback();
});
