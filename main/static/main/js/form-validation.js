document.addEventListener('DOMContentLoaded', function () {

    var EMAIL_REGEX = /^[A-Za-z0-9]+([._%+-][A-Za-z0-9]+)*@([A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?\.)+(com|in|org|net|edu|gov|info|biz|io|co|us|uk|ai)$/i;

    var LIMITS = {
        name:   { max: 40, msg: 'Invalid: maximum 40 characters allowed' },
        mobile: { max: 10, msg: 'Invalid: only 10 digits allowed' },
        email:  { max: 40, msg: 'Invalid: maximum 40 characters allowed' }
    };

    // Characters removed while typing
    var FILTERS = {
        email: function (s) {
            //  remove invalid characters
            s = s.replace(/[^A-Za-z0-9@._%+-]/g, '');
            // allow only ONE @, and no numbers after @
            var i = s.indexOf('@');
            if (i !== -1) {
                var local = s.slice(0, i + 1);
                var domain = s.slice(i + 1).replace(/[@0-9]/g, '');
                s = local + domain;
            }
            return s;
        }
    };

    var rules = {
        name: function (v, final) {
            if (!/^[A-Za-z .]*$/.test(v)) return 'Invalid: only letters, spaces and dots allowed';
            if (final && v.length > 0 && v.length < 3) return 'Invalid: minimum 3 characters';
            return '';
        },

        mobile: function (v) {
            if (v === '') return '';
            if (!/^\d*$/.test(v)) return 'Invalid: digits only';
            if (!/^[6-9]/.test(v)) return 'Invalid: Indian mobile must start with 6, 7, 8 or 9';
            if (v.length < 10) return 'Invalid: enter all 10 digits (now ' + v.length + ')';
            return '';
        },

        
        email: function (v) {
            if (v === '') return '';
            if (v.indexOf('@') === -1) return 'Email must contain @';
            if ((v.match(/@/g) || []).length > 1) return 'Only one @ is allowed';
            if (/^@/.test(v) || /^[._%+-]/.test(v)) return 'Enter letters or numbers before @';
            if (/@$/.test(v) || /@[^A-Za-z0-9]/.test(v)) return 'Enter your domain name after @ (e.g. gmail)';
            if (!/@[^@]*\.[^@]*$/.test(v)) return 'Add a dot after the domain (e.g. gmail.com)';
            if (!EMAIL_REGEX.test(v)) return 'Email must end with .com, .in, .co.in, .edu.in, .org, .net etc.';
            return '';
        }
    };

    var checks = [];

    document.querySelectorAll('[data-validate]').forEach(function (input) {
        var type = input.getAttribute('data-validate');
        if (!rules[type]) return;

        input.removeAttribute('maxlength');

        var msg = document.createElement('p');
        msg.className = 'form-inline-error';
        msg.setAttribute('role', 'alert');
        input.insertAdjacentElement('afterend', msg);

        function show(err) {
            msg.textContent = err;
            input.classList.toggle('form-invalid', err !== '');
        }

        function check(final) {
            var err = rules[type](input.value.trim(), final);
            show(err);
            input.setCustomValidity(err);
            return err === '';
        }

        input.addEventListener('input', function () {
            if (FILTERS[type]) {
                var clean = FILTERS[type](input.value);
                if (clean !== input.value) input.value = clean;
            }

            var limit = LIMITS[type];
            var hitLimit = false;

            if (limit && input.value.length > limit.max) {
                input.value = input.value.slice(0, limit.max);
                hitLimit = true;
            }

            // email: show the message as soon as 40 characters are completed
            if (type === 'email' && input.value.length === LIMITS.email.max) hitLimit = true;

            var ok = check(false);
            if (hitLimit && ok) show(limit.msg);
        });

        input.addEventListener('blur', function () { check(true); });

        // Enter key press panna form submit aagakoodadhu
        input.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') e.preventDefault();
        });

        checks.push({ form: input.form, run: function () { return check(true); } });
    });

    document.querySelectorAll('form').forEach(function (form) {
        form.addEventListener('submit', function (e) {
            var allOk = true;
            checks.forEach(function (c) {
                if (c.form === form && !c.run()) allOk = false;
            });
            if (!allOk) e.preventDefault();
        });
    });

    // Server error: type / select panna udane maraiyanum
function clearServerError(e) {
    var box = e.target.closest ? e.target.closest('.has-error') : null;
    if (!box) return;
    box.classList.remove('has-error');
    box.querySelectorAll('.reg-error').forEach(function (el) { el.remove(); });
}
document.addEventListener('input', clearServerError);
document.addEventListener('change', clearServerError);
});