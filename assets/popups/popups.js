/* TaskMint auth pop-ups: Register, Login, Forgot password (+ "check your email").
   No dependencies. Include popups.css + this file on the landing page.

   Opens from: any link to /login, /register or #signup, any element with data-auth="login|register|forgot",
   the URL hashes #login / #register / #forgot, or from code: TaskMintAuth.open('login').

   For your developer:
   - All texts are in TEXT below, so they can be swapped for the site's translations.
   - The forms are plain <form> elements with name="" on every field. Connect them in onSubmit()
     (marked "CONNECT HERE") to your existing login / register / reset endpoints and Google sign-in.
   - Light or dark mode is copied from the nearest [data-theme] on the page each time a pop-up opens. */
(function () {
  'use strict';
  var CSS_URL = (document.currentScript && document.currentScript.src || '').replace(/popups\.js(\?.*)?$/, 'popups.css');
  function ensureCss() {
    if (!CSS_URL || document.querySelector('link[data-tma-css]')) return;
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = CSS_URL; l.setAttribute('data-tma-css', '');
    (document.head || document.documentElement).appendChild(l);
  }
  ensureCss();

  var TEXT = {
    close: 'Close',
    loginTitle: 'Welcome back', loginSub: 'Log in to your account to continue earning.',
    registerTitle: 'Create your account', registerSub: 'Join for free and start earning in minutes.',
    forgotTitle: 'Forgot your password?', forgotSub: 'Enter the email you registered with and we will send you a reset link.',
    doneTitle: 'Check your email', doneSub: 'We sent a password reset link to', doneHint: 'Didn’t get it? Check your spam folder or',
    resend: 'send it again', resent: 'sent again ✓', backLogin: 'Back to log in',
    username: 'Username', usernamePh: 'Choose a username',
    email: 'Email', emailPh: 'you@example.com',
    password: 'Password', passwordPh: 'Enter your password', newPasswordPh: 'At least 8 characters',
    show: 'Show password', hide: 'Hide password',
    remember: 'Remember me', forgot: 'Forgot password?',
    login: 'Log in', register: 'Create account', sendLink: 'Send reset link',
    or: 'or', googleLogin: 'Continue with Google', googleRegister: 'Sign up with Google',
    noAccount: 'Don’t have an account?', registerNow: 'Register now',
    haveAccount: 'Already have an account?', loginNow: 'Log in',
    rememberPw: 'Remembered it?',
    terms: 'I agree to the <a href="/terms" target="_blank" rel="noopener">Terms and Conditions</a> and <a href="/privacy" target="_blank" rel="noopener">Privacy Policy</a>.',
    errEmail: 'Please enter a valid email address.', errPassword: 'Please enter your password.',
    errNewPassword: 'Use at least 8 characters.', errUsername: 'Please choose a username (3–20 characters).',
    errTerms: 'Please accept the terms to continue.',
    secure: 'Your data is protected and never shared.'
  };

  var ic = {
    mark: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="m8 12 3 3 5-6"/></svg>',
    x: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    user: '<svg class="tma-ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
    mail: '<svg class="tma-ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>',
    lock: '<svg class="tma-ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
    eye: '<svg class="on" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg><svg class="off" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18M10.6 5.1A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6A17.6 17.6 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',
    tick: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>',
    key: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="15" r="4"/><path d="m10.8 12.2 8.7-8.7M17 6l2.5 2.5M14.5 8.5 17 11"/></svg>',
    user2: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="8" r="4"/><path d="M3 21a7 7 0 0 1 14 0M19 8v6M16 11h6"/></svg>',
    send: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/><circle cx="19" cy="6" r="3.2" fill="currentColor" stroke="none"/></svg>',
    google: '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>'
  };

  function field(name, type, label, ph, icon, err, extra) {
    var eye = type === 'password';
    return '<div class="tma-f" data-f="' + name + '"><label class="tma-l" for="tma-' + extra.id + '">' + label + '</label>' +
      '<div class="tma-in"><input id="tma-' + extra.id + '" name="' + name + '" type="' + type + '" placeholder="' + ph + '"' +
      (extra.ac ? ' autocomplete="' + extra.ac + '"' : '') + (eye ? ' class="has-eye"' : '') + ' required>' + icon +
      (eye ? '<button type="button" class="tma-eye" aria-pressed="false" aria-label="' + TEXT.show + '">' + ic.eye + '</button>' : '') +
      '</div><div class="tma-e" role="alert">' + err + '</div></div>';
  }
  function head(icon, t, s, id) {
    return '<div class="tma-mark" aria-hidden="true">' + icon + '</div><h2 class="tma-h" id="' + id + '">' + t + '</h2><p class="tma-sub">' + s + '</p>';
  }
  function spinBtn(label) { return '<button class="tma-btn" type="submit"><span>' + label + '</span><i class="tma-spin" aria-hidden="true"></i></button>'; }

  var html =
    '<div class="tma-shade" data-close></div>' +
    '<div class="tma-card" role="dialog" aria-modal="true" aria-labelledby="tma-t-login">' +
      '<div class="tma-grab" aria-hidden="true"></div>' +
      '<button class="tma-x" type="button" data-close aria-label="' + TEXT.close + '">' + ic.x + '</button>' +

      /* LOGIN */
      '<section class="tma-view" data-view="login">' + head(ic.mark, TEXT.loginTitle, TEXT.loginSub, 'tma-t-login') +
        '<form class="tma-form" data-form="login" novalidate>' +
          field('email', 'email', TEXT.email, TEXT.emailPh, ic.mail, TEXT.errEmail, { id: 'l-email', ac: 'email' }) +
          field('password', 'password', TEXT.password, TEXT.passwordPh, ic.lock, TEXT.errPassword, { id: 'l-pass', ac: 'current-password' }) +
          '<div class="tma-row"><label class="tma-chk"><input type="checkbox" name="remember" checked><i>' + ic.tick + '</i>' + TEXT.remember + '</label>' +
          '<button type="button" class="tma-link" data-go="forgot">' + TEXT.forgot + '</button></div>' +
          spinBtn(TEXT.login) +
          '<div class="tma-or">' + TEXT.or + '</div>' +
          '<button type="button" class="tma-alt" data-google="login">' + ic.google + TEXT.googleLogin + '</button>' +
        '</form>' +
        '<p class="tma-foot">' + TEXT.noAccount + ' <button type="button" class="tma-link" data-go="register">' + TEXT.registerNow + '</button></p>' +
      '</section>' +

      /* REGISTER */
      '<section class="tma-view" data-view="register">' + head(ic.user2, TEXT.registerTitle, TEXT.registerSub, 'tma-t-register') +
        '<form class="tma-form" data-form="register" novalidate>' +
          field('username', 'text', TEXT.username, TEXT.usernamePh, ic.user, TEXT.errUsername, { id: 'r-user', ac: 'username' }) +
          field('email', 'email', TEXT.email, TEXT.emailPh, ic.mail, TEXT.errEmail, { id: 'r-email', ac: 'email' }) +
          field('password', 'password', TEXT.password, TEXT.newPasswordPh, ic.lock, TEXT.errNewPassword, { id: 'r-pass', ac: 'new-password' }) +
          '<div class="tma-f" data-f="terms"><label class="tma-chk"><input type="checkbox" name="terms" checked><i>' + ic.tick + '</i><span>' + TEXT.terms + '</span></label>' +
          '<div class="tma-e" role="alert">' + TEXT.errTerms + '</div></div>' +
          spinBtn(TEXT.register) +
          '<div class="tma-or">' + TEXT.or + '</div>' +
          '<button type="button" class="tma-alt" data-google="register">' + ic.google + TEXT.googleRegister + '</button>' +
        '</form>' +
        '<p class="tma-foot">' + TEXT.haveAccount + ' <button type="button" class="tma-link" data-go="login">' + TEXT.loginNow + '</button></p>' +
      '</section>' +

      /* FORGOT PASSWORD */
      '<section class="tma-view" data-view="forgot">' + head(ic.key, TEXT.forgotTitle, TEXT.forgotSub, 'tma-t-forgot') +
        '<form class="tma-form" data-form="forgot" novalidate>' +
          field('email', 'email', TEXT.email, TEXT.emailPh, ic.mail, TEXT.errEmail, { id: 'f-email', ac: 'email' }) +
          spinBtn(TEXT.sendLink) +
        '</form>' +
        '<p class="tma-foot">' + TEXT.rememberPw + ' <button type="button" class="tma-link" data-go="login">' + TEXT.backLogin + '</button></p>' +
      '</section>' +

      /* EMAIL SENT */
      '<section class="tma-view tma-done" data-view="sent">' +
        '<div class="tma-mark" aria-hidden="true">' + ic.send + '</div>' +
        '<h2 class="tma-h" id="tma-t-sent">' + TEXT.doneTitle + '</h2>' +
        '<p class="tma-sub">' + TEXT.doneSub + '<br><span class="tma-mail" data-mail></span></p>' +
        '<div class="tma-form"><button class="tma-btn" type="button" data-go="login"><span>' + TEXT.backLogin + '</span></button></div>' +
        '<p class="tma-foot">' + TEXT.doneHint + ' <button type="button" class="tma-link" data-resend>' + TEXT.resend + '</button>.</p>' +
      '</section>' +
    '</div>';

  var root, card, lastFocus, current;

  function build() {
    ensureCss();
    if (root && document.body.contains(root)) return;
    root = document.createElement('div');
    root.className = 'tma'; root.setAttribute('data-open', 'off'); root.innerHTML = html;
    document.body.appendChild(root);
    card = root.querySelector('.tma-card');

    root.addEventListener('click', function (e) {
      var t = e.target.closest('[data-close],[data-go],.tma-eye,[data-google],[data-resend]');
      if (!t) return;
      if (t.hasAttribute('data-close')) return close();
      if (t.hasAttribute('data-go')) return show(t.getAttribute('data-go'), true);
      if (t.classList.contains('tma-eye')) {
        var inp = t.parentNode.querySelector('input'), on = inp.type === 'password';
        inp.type = on ? 'text' : 'password'; t.setAttribute('aria-pressed', on); t.setAttribute('aria-label', on ? TEXT.hide : TEXT.show);
        return;
      }
      if (t.hasAttribute('data-google')) return onGoogle(t.getAttribute('data-google'));
      if (t.hasAttribute('data-resend')) { var f = root.querySelector('[data-form="forgot"]'); return onSubmit('forgot', f, true); }
    });
    root.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, kind = f.getAttribute('data-form');
      if (validate(f, kind)) onSubmit(kind, f);
    });
    root.addEventListener('input', function (e) {
      var fw = e.target.closest('.tma-f'); if (fw) fw.setAttribute('data-err', 'off');
    });
    root.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      if (e.key === 'Tab') trap(e);
    });
  }

  function validate(f, kind) {
    var ok = true;
    function mark(name, bad) {
      var w = f.querySelector('[data-f="' + name + '"]'); if (!w) return;
      w.setAttribute('data-err', bad ? 'on' : 'off');
      var chk = w.querySelector('.tma-chk'); if (chk) chk.setAttribute('data-err', bad ? 'on' : 'off');
      if (bad && ok) { ok = false; var i = w.querySelector('input'); if (i) i.focus(); }
    }
    var v = function (n) { var i = f.elements[n]; return i ? (i.type === 'checkbox' ? i.checked : i.value.trim()) : ''; };
    if (kind === 'register') mark('username', !/^.{3,20}$/.test(v('username')));
    mark('email', !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email')));
    if (kind === 'login') mark('password', !v('password'));
    if (kind === 'register') { mark('password', v('password').length < 8); mark('terms', !v('terms')); }
    return ok;
  }

  /* ===== CONNECT HERE ===== Replace the demo timeout with the real request to your backend. */
  function onSubmit(kind, f, isResend) {
    var btn = f.querySelector('.tma-btn');
    if (btn) btn.setAttribute('data-busy', 'on');
    var data = {}; Array.prototype.forEach.call(f.elements, function (el) { if (el.name) data[el.name] = el.type === 'checkbox' ? el.checked : el.value; });
    setTimeout(function () {                     // demo only
      if (btn) btn.setAttribute('data-busy', 'off');
      if (kind === 'forgot') {
        root.querySelector('[data-mail]').textContent = data.email;
        if (!isResend) show('sent', true);
        else { var r = root.querySelector('[data-resend]'); r.textContent = TEXT.resent; r.disabled = true;
          setTimeout(function () { r.textContent = TEXT.resend; r.disabled = false; }, 4000); }
      } else {
        close();                                   // after a real login/register: redirect to the dashboard
      }
    }, 900);
  }
  function onGoogle(kind) { /* CONNECT HERE: start your Google sign-in */ }

  function theme() {
    var t = document.querySelector('[data-theme]');
    root.setAttribute('data-theme', t ? t.getAttribute('data-theme') : 'dark');
  }
  function show(view, focus) {
    current = view;
    root.querySelectorAll('[data-err="on"]').forEach(function (el) { el.setAttribute('data-err', 'off'); });
    root.querySelectorAll('.tma-view').forEach(function (v) { v.setAttribute('data-on', v.getAttribute('data-view') === view ? 'on' : 'off'); });
    card.setAttribute('aria-labelledby', 'tma-t-' + view);
    card.scrollTop = 0;
    if (focus) {
      var v = root.querySelector('[data-view="' + view + '"]');
      var first = v.querySelector('input') || v.querySelector('.tma-btn');
      setTimeout(function () { if (first && window.matchMedia('(pointer:fine)').matches) first.focus(); else card.focus({ preventScroll: true }); }, 60);
    }
  }
  function open(view) {
    build(); theme();
    if (root.getAttribute('data-open') !== 'on') lastFocus = document.activeElement;
    card.setAttribute('tabindex', '-1');
    show(view || 'login', false);
    document.documentElement.classList.add('tma-lock');
    requestAnimationFrame(function () { root.setAttribute('data-open', 'on'); show(current, true); });
  }
  function close() {
    if (!root || root.getAttribute('data-open') !== 'on') return;
    root.setAttribute('data-open', 'off');
    document.documentElement.classList.remove('tma-lock');
    if (/^#(login|register|forgot)$/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function trap(e) {
    var v = root.querySelector('.tma-view[data-on="on"]');
    var els = [root.querySelector('.tma-x')].concat([].slice.call(v.querySelectorAll('a,button,input,[tabindex]:not([tabindex="-1"])')))
      .filter(function (el) { return !el.disabled && el.offsetParent !== null; });
    if (!els.length) return;
    var a = els[0], b = els[els.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); }
    else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); }
  }

  /* Open from the page's own buttons and links. */
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var a = e.target.closest('[data-auth],a[href]');
    if (!a || (root && root.contains(a))) return;
    var view = a.getAttribute('data-auth');
    if (!view) {
      var h = a.getAttribute('href') || '';
      view = /^\/login\/?$/.test(h) ? 'login' : /^(\/register\/?|#signup)$/.test(h) ? 'register' : /^\/forgot/.test(h) ? 'forgot' : '';
    }
    if (!view) return;
    e.preventDefault();
    open(view);
  }, true);
  function fromHash() { var m = /^#(login|register|forgot)$/.exec(location.hash); if (m) open(m[1]); }
  window.addEventListener('hashchange', fromHash);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fromHash); else fromHash();

  window.TaskMintAuth = { open: open, close: close, text: TEXT };
})();
