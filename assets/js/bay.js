(() => {
    const dialog = document.querySelector('.console');
    if (!dialog) return;

    const clock = document.querySelector('[data-sgt]');
    const sgt = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Singapore', hour: '2-digit', minute: '2-digit'
    });
    const tick = () => { clock.textContent = sgt.format(new Date()) + ' SGT'; };
    tick();
    setInterval(tick, 10000);

    const bay = document.querySelector('.bay');
    const controls = bay.querySelector('.weather');
    const canvas = bay.querySelector('.shower');
    const ctx = canvas.getContext('2d');
    const root = document.documentElement;
    let visible = true;
    let frame = 0;
    let last = 0;
    // One small canvas, at most 24 fps, only while the rainy harbour is visible.
    const drops = Array.from({ length: 270 }, () => ({
        x: Math.random(), y: Math.random(), depth: .35 + Math.random() * .65
    }));
    const rain = now => {
        frame = 0;
        if (bay.dataset.sky !== 'rain' || !visible || document.hidden) return;
        if (root.dataset.motion === 'running') frame = requestAnimationFrame(rain);
        if (frame && now - last < 41) return;
        const dt = frame ? Math.min(80, now - last) : 0;
        last = now;
        const w = canvas.width, h = canvas.height;
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = '#c1dfff';
        for (const drop of drops) {
            const speed = dt * .56 * drop.depth;
            drop.y = (drop.y + speed / h) % 1;
            drop.x = (1 + drop.x - speed * .23 / w) % 1;
            const x = drop.x * w, y = drop.y * h;
            const fade = w <= 760 ? (y - h + w * .46) / 80 : (drop.x - .33) * 5;
            ctx.globalAlpha = Math.max(0, Math.min(1, fade)) * drop.depth * .52;
            ctx.beginPath();
            ctx.moveTo(x,y);
            ctx.lineTo(x - 3 * drop.depth,y + 13 * drop.depth);
            ctx.stroke();
        }
    };
    const sync = () => {
        cancelAnimationFrame(frame);
        rain(performance.now());
    };
    const resize = () => {
        canvas.width = bay.clientWidth;
        canvas.height = bay.clientHeight;
        sync();
    };
    resize();
    window.addEventListener('resize',resize);
    document.addEventListener('visibilitychange',sync);
    new MutationObserver(sync).observe(root,{ attributes:true, attributeFilter:['data-motion'] });
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(bay);
    }
    const scene = name => {
        bay.dataset.sky = name;
        canvas.hidden = name !== 'rain';
        for (const button of controls.children) button.setAttribute('aria-pressed', String(button.dataset.scene === name));
        try { sessionStorage.setItem('vishctl-sky',name); } catch {}
        sync();
    };
    controls.hidden = false;
    for (const button of controls.children) button.onclick = () => scene(button.dataset.scene);
    try { scene(sessionStorage.getItem('vishctl-sky') || 'sunset'); } catch {}

    // Pixel fireworks are opt-in. Draw short, fading arcs in the sky only.
    const sky = bay.querySelector('.sky-play');
    const lights = sky.querySelector('canvas');
    const brush = lights.getContext('2d');
    const bursts = [];
    const colours = ['#ff9c71', '#86f5e5', '#ffe5a8', '#d3baff'];
    let drawing = false;
    const renderSparks = now => {
        brush.clearRect(0, 0, lights.width, lights.height);
        if (!visible || document.hidden || root.dataset.motion !== 'running') bursts.length = 0;
        while (bursts.length && now - bursts[0].start > 1500) bursts.shift();
        for (const {x, y, start, colour} of bursts) {
            const t = (now - start) / 1000;
            if (t < 0) continue;
            const size = Math.min(50, lights.height * .32);
            for (let i = 0; i < 56; i++) {
                const angle = i * 2.4;
                const radius = size * (i % 3 === 0 ? .6 : 1);
                for (let j = 0; j < 5; j++) {
                    const age = Math.max(0, t - j * .042);
                    const d = radius * (1 - Math.exp(-3.5 * age));
                    brush.fillStyle = j === 0 && i % 3 ? '#fff5d3' : colour;
                    brush.globalAlpha = (1 - j / 5) * Math.min(1, 1.5 - t);
                    brush.fillRect(Math.round(x + Math.cos(angle)*d),
                        Math.round(y + Math.sin(angle)*d + size*.38*age*age), 1, 1);
                }
            }
        }
        drawing = bursts.length > 0;
        if (drawing) requestAnimationFrame(renderSparks);
    };
    const sparkle = (x, y) => {
        if (root.dataset.motion !== 'running') return;
        if (lights.width !== Math.ceil(sky.clientWidth/2) || lights.height !== Math.ceil(sky.clientHeight/2)) {
            lights.width = Math.ceil(sky.clientWidth/2);
            lights.height = Math.ceil(sky.clientHeight/2);
        }
        if (bursts.length >= 5) bursts.shift();
        bursts.push({ x: x / 2, y: y / 2, start: performance.now(), colour: colours[Math.floor(Math.random()*4)] });
        if (!drawing) renderSparks(performance.now());
    };
    sky.hidden = false;
    sky.onclick = event => {
        const bounds = sky.getBoundingClientRect();
        sparkle(event.detail ? event.clientX - bounds.left : bounds.width*.5,
            event.detail ? event.clientY - bounds.top : bounds.height*.4);
    };

    const input = dialog.querySelector('input');
    const output = dialog.querySelector('[role=log]');
    const posts = [...dialog.querySelector('template').content.querySelectorAll('a')];
    const history = [];
    let position = 0;
    const print = (message) => {
        const line = document.createElement('div');
        line.append(message);
        output.append(line);
        if (output.childElementCount > 150) output.firstElementChild.remove();
    };
    const list = (matches) => {
        if (!matches.length) print('No matches. Try find gpu');
        matches.forEach(post => print(post.cloneNode(true)));
    };
    const run = (value) => {
        const command = value.trim().toLowerCase().replace(/^vishctl +/, '');
        if (!command) return;
        history.push(value);
        position = history.length;
        print('❯ ' + value);
        switch (command) {
            case 'help':
                print('ls             latest posts');
                print('find <word>    search all ' + posts.length + ' titles');
                print('random         open a random post');
                print('map            explore AI Infra Islands');
                print('sunset / night / rain   change the skyline');
                print('fireworks      light up Marina Bay');
                print('whoami         meet Vishnu');
                print('tok            call the robot');
                print('clear / exit   clear output / close');
                break;
            case 'fireworks':
                if (root.dataset.motion !== 'running') {
                    print('Fireworks are off while motion is paused.');
                    break;
                }
                dialog.close();
                scene('night');
                [.23,.73,.47].forEach((x,i) => setTimeout(() => sparkle(sky.clientWidth*x, sky.clientHeight*(i === 2 ? .32 : .5)), 550 + i*350));
                break;
            case 'map':
                location.assign('/map/');
                break;
            case 'sunset':
            case 'night':
            case 'rain':
                scene(command);
                dialog.close();
                break;
            case 'ls':
            case 'get notes':
                list(posts.slice(0, 5));
                break;
            case 'random':
                location.assign(posts[Math.floor(Math.random() * posts.length)].href);
                break;
            case 'whoami': {
                print(document.querySelector('.bay-intro p').innerText);
                const about = document.querySelector('.bay-intro p a').cloneNode(true);
                about.textContent = 'Open my interactive résumé →';
                print(about);
                break;
            }
            case 'tok':
                if (document.querySelector('.tok-bot')) {
                    dialog.close();
                    document.querySelector('.tok-bot').click();
                } else print('Tok is hidden for this session.');
                break;
            case 'clear': output.replaceChildren(); break;
            case 'exit': dialog.close(); break;
            default:
                if (command.startsWith('find ')) {
                    list(posts.filter(post => post.textContent.toLowerCase().includes(command.slice(5).trim())));
                } else print('Unknown command. Type help for the list.');
        }
        output.scrollTop = output.scrollHeight;
        input.value = '';
        if (dialog.open) input.focus();
    };

    print('Welcome to vishctl. Try find gpu or use the commands below.');
    dialog.querySelector('header button').onclick = () => dialog.close();
    document.querySelector('[data-console]').onclick = event => {
        event.preventDefault();
        dialog.showModal();
    };
    dialog.querySelector('form').onsubmit = event => {
        event.preventDefault();
        run(input.value);
    };
    dialog.querySelectorAll('.console-keys button').forEach(button => {
        button.onclick = () => run(button.textContent);
    });
    input.onkeydown = event => {
        if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
        event.preventDefault();
        position = Math.max(0, Math.min(history.length, position + (event.key === 'ArrowUp' ? -1 : 1)));
        input.value = history[position] || '';
    };
    document.addEventListener('keydown', event => {
        if (event.key === '`' && !dialog.open && !event.metaKey && !event.ctrlKey && !event.altKey) {
            event.preventDefault();
            dialog.showModal();
        }
    });
})();
