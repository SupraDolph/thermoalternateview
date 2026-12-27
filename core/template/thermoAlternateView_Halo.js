// Jeedom peut remplacer le HTML de la tuile sans rejouer son script après « Appliquer ».
;(function () {
    if (window.thermoAlternateViewHalo?.v7) return;
    const instances = new WeakMap();
    function mount(root) {
        if (!root || instances.has(root) || !root.querySelector('.th-next')) return;
        const tile = root.closest('.eqLogic');
        if (!tile || !tile.dataset.eqlogic_uid) return;
        instances.set(root, initHalo(tile.dataset.eqlogic_uid, root, tile));
    }
    window.thermoAlternateViewHalo = uid => mount(document.querySelector('.eqLogic[data-eqlogic_uid="' + uid + '"] .tav-halo'));
    window.thermoAlternateViewHalo.v7 = true;
    function visit(node, callback) {
        if (node.nodeType !== 1) return;
        if (node.matches('.tav-halo')) callback(node);
        else node.querySelectorAll('.tav-halo').forEach(callback);
    }
    new MutationObserver(records => {
        for (const record of records) {
            record.removedNodes.forEach(node => visit(node, root => {
                if (root.isConnected) return;
                instances.get(root)?.();
                instances.delete(root);
            }));
            record.addedNodes.forEach(node => visit(node, root => {
                if (root.isConnected) mount(root);
            }));
        }
    }).observe(document.body, {childList:true, subtree:true});
    document.querySelectorAll('.tav-halo').forEach(mount);

function initHalo(uid, root, tile) {
    root.dataset.ready = '1';
    const find = selector => root.querySelector(selector);
    const data = root.dataset;
    const config = JSON.parse(data.config);
    const target = find('.th-target');
    const lock = find('.th-lock');
    const modes = root.querySelectorAll('.th-mode button');
    const next = find('.th-next');
    const steps = root.querySelectorAll('[data-step]');
    const number = value => String(value).trim() ? Number(String(value).replace(',', '.')) : NaN;
    const valid = id => Number(id) > 0;
    let confirmed = valid(target.dataset.cmd_id) ? number(find('.th-target b').textContent) : NaN;
    let timer;
    const ring = find('.th-ring');
    const delta = find('.th-delta');
    const room = find('.th-room');
    const unit = find('.th-room sup').textContent;
    const min = Number.isFinite(number(config.min)) ? number(config.min) : 5;
    const max = Number.isFinite(number(config.max)) ? number(config.max) : 30;
    const clamp = value => Math.max(min, Math.min(max, value));
    const locale = config.locale;
    const formatter = new Intl.NumberFormat(locale === 'en' ? 'en' : 'fr', {useGrouping:false, maximumFractionDigits:1});
    const metricFormatter = new Intl.NumberFormat(locale === 'en' ? 'en' : 'fr', {useGrouping:false, maximumFractionDigits:2});
    const format = value => formatter.format(Math.abs(value) < .05 ? 0 : value);
    const tenths = value => Math.round(number(format(value)) * 10);
    let measured = valid(room.dataset.cmd_id) ? number(room.querySelector('b').textContent) : NaN;
    const angle = value => (clamp(value) - min) / (max - min) * 260 - 130;
    let pointer = null;
    let preview = confirmed;

    // Même repère pour les tracés et les gestes, indépendamment de la taille de la tuile.
    function point(value) {
        const radians = angle(value) * Math.PI / 180;
        return [120 + 94 * Math.sin(radians), 116 - 94 * Math.cos(radians)];
    }
    function arc(selector, start, end) {
        const large = angle(end) - angle(start) > 180 ? 1 : 0;
        const path = angle(end) > angle(start)
            ? 'M' + point(start).join(' ') + ' A94 94 0 ' + large + ' 1 ' + point(end).join(' ') : '';
        find(selector).setAttribute('d', path);
    }
    function marker(selector, value) {
        const dot = find(selector);
        dot.style.display = Number.isFinite(value) ? '' : 'none';
        if (!Number.isFinite(value)) return;
        const [x,y] = point(value);
        dot.setAttribute('cx', x);
        dot.setAttribute('cy', y);
    }
    arc('.th-track', min, max);
    arc('.th-hit', min, max);
    ring.setAttribute('aria-valuemin', min);
    ring.setAttribute('aria-valuemax', max);
    ring.querySelectorAll('text').forEach((el,i) => el.textContent = format(i ? max : min) + '°');

    function draw() {
        room.querySelector('b').textContent = Number.isFinite(measured) ? format(measured) : '—';
        // Calculer l'écart à la précision affichée, sans modifier la consigne envoyée.
        const difference = (tenths(preview) - tenths(measured)) / 10;
        delta.textContent = !Number.isFinite(difference) ? '—' : difference === 0 ? delta.dataset.reached
            : format(Math.abs(difference)) + ' ' + unit + ' ' + (difference > 0 ? delta.dataset.up : delta.dataset.down);
        arc('.th-fill', min, Math.min(measured, preview));
        arc('.th-gap', Math.min(measured, preview), Math.max(measured, preview));
        marker('.th-measured', measured);
        marker('.th-thumb', preview);
        const disabled = !!config.locked || !valid(data.action) || !Number.isFinite(preview) || max <= min;
        ring.setAttribute('aria-disabled', String(disabled));
        ring.tabIndex = disabled ? -1 : 0;
        if (Number.isFinite(preview)) {
            ring.setAttribute('aria-valuenow', preview);
            ring.setAttribute('aria-valuetext', format(preview) + ' ' + unit);
        } else {
            ring.removeAttribute('aria-valuenow');
            ring.removeAttribute('aria-valuetext');
        }
    }

    function submit(value) {
        if (!root.isConnected || config.locked || !valid(data.action) || !Number.isFinite(value)) return;
        jeedom.cmd.execute({id: data.action, value: {slider: value}, error: cancelPending});
    }
    function move(event) {
        const local = ring.createSVGPoint();
        local.x = event.clientX;
        local.y = event.clientY;
        const pos = local.matrixTransform(ring.getScreenCTM().inverse());
        const x = pos.x - 120, y = 116 - pos.y;
        if (Math.hypot(x, y) < 50) return;
        const degrees = Math.atan2(x, y) * 180 / Math.PI;
        if (Math.abs(degrees) > 150) return;
        displayTarget(clamp(Math.round((min + (degrees + 130) / 260 * (max - min)) * 2) / 2));
    }
    ring.onpointerdown = event => {
        if (event.button !== 0 || pointer !== null || ring.getAttribute('aria-disabled') === 'true') return;
        event.preventDefault();
        event.stopPropagation();
        clearTimeout(timer);
        timer = null;
        pointer = event.pointerId;
        ring.setPointerCapture(pointer);
        move(event);
    };
    ring.onpointermove = event => {
        if (pointer === event.pointerId) move(event);
    };
    ring.onpointerup = event => {
        if (pointer !== event.pointerId) return;
        move(event);
        pointer = null;
        submit(preview);
    };
    ring.onpointercancel = ring.onlostpointercapture = event => {
        if (pointer === event.pointerId) cancelPending();
    };
    ring.onkeydown = event => {
        if (ring.getAttribute('aria-disabled') === 'true' || pointer !== null) return;
        const keys = {ArrowUp:preview + .5, ArrowRight:preview + .5, ArrowDown:preview - .5,
            ArrowLeft:preview - .5, Home:min, End:max};
        if (!Number.isFinite(keys[event.key])) return;
        event.preventDefault();
        schedule(clamp(keys[event.key]));
    };


    function displayTarget(value) {
        preview = value;
        draw();
        find('.th-target b').textContent = Number.isFinite(value) ? format(value) : '—';
        steps.forEach(button => {
            const proposed = value + Number(button.dataset.step);
            button.disabled = !!config.locked || !valid(data.action) || !Number.isFinite(proposed)
                || proposed < min || proposed > max;
        });
    }

    function cancelPending() {
        pointer = null;
        clearTimeout(timer);
        timer = null;
        displayTarget(confirmed);
    }

    function schedule(value) {
        displayTarget(value);
        clearTimeout(timer);
        timer = setTimeout(function () {
            timer = null;
            submit(value);
        }, 300);
    }
    steps.forEach(button => {
        button.onclick = () => {
            if (pointer === null) schedule(preview + Number(button.dataset.step));
        };
    });

    function updateLock() {
        const action = config.locked ? config.unlock : config.lock;
        lock.setAttribute('aria-pressed', String(!!config.locked));
        lock.disabled = !valid(action) || !valid(config.lockState);
        lock.onclick = () => jeedom.cmd.execute({id: action});
        modes.forEach(button => button.disabled = !!config.locked);
        if (config.locked || (!timer && pointer === null)) cancelPending();
    }
    if (data.lock) root.style.setProperty('--lock', data.lock);
    updateLock();

    // Ne déplacer que la barre des modes, sans déplacer le dashboard.
    const modeBar = find('.th-mode');
    function revealMode() {
        const selected = modeBar.querySelector('[aria-pressed="true"]');
        if (!selected || !modeBar.clientWidth) return;
        const bounds = modeBar.getBoundingClientRect();
        const item = selected.getBoundingClientRect();
        if (item.left < bounds.left) modeBar.scrollLeft += item.left - bounds.left;
        else if (item.right > bounds.right) modeBar.scrollLeft += item.right - bounds.right;
    }
    const labels = config.labels || {};
    const hasCustomMode = !!modeBar.querySelector('use[href$="#shape-icon-other"]');
    modes.forEach(button => button.setAttribute('aria-label', button.textContent.trim()));
    function fitModes() {
        const compact = !hasCustomMode && modeBar.clientWidth < modes.length * 48;
        modeBar.classList.toggle('th-icons', compact);
        revealMode();
    }
    const resize = typeof ResizeObserver !== 'undefined' && new ResizeObserver(fitModes);
    if (resize) resize.observe(modeBar);
    fitModes();
    // La grille Jeedom 4.6 relit le palier initial à chaque resize de la fenêtre.
    // Synchroniser le palier après le geste, laisser Jeedom enregistrer les dimensions.
    const grid = !root.classList.contains('th-mobile') && new MutationObserver(() => {
        if (!tile.classList.contains('editingMode') || tile.dataset.stepHeight === undefined) return;
        const steps = window.jeedomUtils?.tileHeightSteps;
        if (!Array.isArray(steps) || !steps.length) return;
        const height = tile.offsetHeight;
        if (!height) return;
        const index = steps.reduce((best, size, i) =>
            Math.abs(size-height) < Math.abs(steps[best]-height) ? i : best, 0);
        tile.dataset.stepHeight = String(index);
    });
    if (grid) grid.observe(tile, {attributes:true, attributeFilter:['data-conf-width']});
    function updateMode(value) {
        config.mode = String(value).trim().toLowerCase();
        modes.forEach(button => {
            const active = button.textContent.trim().toLowerCase() === config.mode;
            button.setAttribute('aria-pressed', String(active));
        });
        revealMode();
        updateStatus(config.status);
    }
    updateMode(config.mode);
    modes.forEach(button => {
        button.onclick = () => {
            if (config.locked) return;
            cancelPending();
            const previous = config.mode;
            updateMode(button.textContent);
            jeedom.cmd.execute({id: button.dataset.action, error: () => updateMode(previous)});
        };
    });

    function updateStatus(status) {
        const accents = {heat: '#ffac79', cool: '#79d4ff', wait: '#ffda83'};
        config.status = status;
        const raw = String(status || '').trim().toLowerCase();
        const aliases = {
            heat:['chauffage','heating'], cool:['climatisation','air conditioning','cooling'],
            wait:['suspendu','suspended'], idle:['arrêté','arrete','stopped','idle','en attente'],
            off:['off','arrêt','disabled']
        };
        let state = Object.keys(aliases).find(key => aliases[key].includes(raw) || (raw && config[key] === status));
        if (state === 'idle' && ['off','arrêt','arret'].includes(config.mode)) state = 'off';
        data.state = state || 'idle';
        root.style.setProperty('--control', accents[state] || '#8ddccc');
        root.style.setProperty('--accent', accents[state] && data[state] || accents[state] || '#8ddccc');
        find('.th-state').textContent = labels[state] || status || '—';
    }

    function updateReading(field, value) {
        const reading = number(value);
        if (field.classList.contains('tav-co2')) {
            field.querySelector('b').textContent = Number.isFinite(reading) && reading >= 0 ? Math.round(reading) : '—';
            return;
        }
        if (field === room) {
            measured = reading;
            return;
        }
        field.querySelector('b').textContent = !Number.isFinite(reading) ? '—'
            : field.hasAttribute('data-temperature') ? format(reading) : metricFormatter.format(reading);
    }

    root.querySelectorAll('[data-cmd_id]').forEach(field => {
        if (field.parentNode.classList.contains('th-metrics')) {
            updateReading(field, field.querySelector('b').textContent);
        }
        if (!valid(field.dataset.cmd_id)) {
            if (field.parentNode.classList.contains('th-metrics')) field.style.display = 'none';
            else field.querySelector('b').textContent = '—';
        }
        if (field.classList.contains('history')) {
            field.tabIndex = 0;
            field.setAttribute('role', 'button');
            field.onkeydown = event => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    field.click();
                }
            };
        }
    });
    draw();
    function refreshCalendar() {
        if (next.style.display === 'none') return;
        $.ajax({
            type: 'POST', url: 'plugins/thermoAlternateView/core/ajax/thermoAlternateView.ajax.php',
            data: {
                action: 'getNextEventCalendar', eqLogic_id: data.equipment,
                showEventName: config.showEventName ? '1' : '0'
            },
            dataType: 'json', success: result => {
                if (result.state === 'ok') next.textContent = result.result;
            }
        });
    }

    const eventName = 'cmd::update.tavHalo' + uid.replace(/[^A-Za-z0-9]/g, '_');
    function onUpdate(event, options) {
        if (!root.isConnected) return;
        const updates = options || (event.originalEvent && event.originalEvent.detail);
        let refresh = false;
        [].concat(updates || []).forEach(update => {
            const id = String(update.cmd_id);
            if (!valid(id)) return;
            const value = update.value;
            if (id === String(config.lockState)) {
                config.locked = Number(value);
                updateLock();
            }
            if (id === data.mode) {
                updateMode(value);
                refresh = true;
            }
            if (id === data.status) updateStatus(value);
            if (id === target.dataset.cmd_id || id === data.action) {
                if (id === data.action && !Number.isFinite(number(value))) return;
                confirmed = number(value);
                if (!timer && pointer === null) displayTarget(confirmed);
                refresh = true;
            } else {
                root.querySelectorAll('[data-cmd_id]').forEach(field => {
                    if (field.dataset.cmd_id === id) updateReading(field, value);
                });
            }
        });
        draw();
        if (refresh) refreshCalendar();
    }
    $('body').on(eventName, onUpdate);
    return () => {
        clearTimeout(timer);
        if (resize) resize.disconnect();
        if (grid) grid.disconnect();
        $('body').off(eventName, onUpdate);
    };
}
})();
