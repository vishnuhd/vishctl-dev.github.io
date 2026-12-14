// A one-button game inside the About page CRT. All distances are in display pixels.
(() => {
    const button = document.querySelector('.workstation');
    const ctx = button.querySelector('.arcade').getContext('2d');
    if (!ctx) return;
    button.hidden = false;
    const status = button.querySelector('[role=status]');
    let frame, previous, height, speed, bug, score;
    const rect = (x, y, w, h, color) => {
        ctx.fillStyle = color;
        ctx.fillRect(Math.round(x), Math.round(y), w, h);
    };
    const label = (message, y, size = 12) => {
        ctx.fillStyle = '#98ffcd';
        ctx.font = 'bold ' + size + 'px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(message, 72, y);
    };
    function robot(x, y) {
        rect(x+7,y-4,2,5,'#ffb387');
        rect(x+2,y+11,3,5,'#76acc8');
        rect(x+10,y+11,3,5,'#76acc8');
        rect(x,y,16,13,'#8edacb');
        rect(x+2,y+2,12,8,'#132433');
        rect(x+6,y+4,2,4,'#9effd8');
        rect(x+11,y+4,2,4,'#9effd8');
    }
    function idle(over = false) {
        cancelAnimationFrame(frame);
        frame = null;
        ctx.clearRect(0,0,144,96);
        robot(64,15);
        label(over ? 'SCORE ' + score : 'TOK JUMP', 53, 17);
        label(over ? '▶ RETRY' : '▶ TAP TO JUMP', 76);
        status.textContent = over ? 'Game over. Score ' + score : 'Ready to play';
    }
    function tick(now) {
        const dt = Math.min(.035,(now - previous)/1000);
        previous = now;
        speed -= 500 * dt;
        height = Math.max(0,height + speed * dt);
        bug -= Math.min(145,85 + score * 4) * dt;
        if (bug < -10) { bug = 144; score++; }
        if (bug < 35 && bug > 12 && height < 10) return idle(true);
        ctx.clearRect(0,0,144,96);
        label('JUMP   ' + score,18);
        rect(0,77,144,2,'#76acc8');
        robot(20,61-height);
        rect(bug,68,10,9,'#ff916e');
        rect(bug-2,71,14,2,'#ff916e');
        rect(bug+2,70,2,3,'#42192d');
        rect(bug+6,70,2,3,'#42192d');
        frame = requestAnimationFrame(tick);
    }
    button.addEventListener('click', () => {
        if (!frame) {
            previous = performance.now();
            score = height = 0;
            speed = 193;
            bug = 144;
            status.textContent = 'Tap or press space to jump';
            tick(previous);
        } else if (!height) speed = 193;
    });
    button.addEventListener('keydown', event => {
        if (event.key === 'Escape') idle();
    });
    button.addEventListener('blur', () => { if (frame) idle(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && frame) idle(); });
    idle();
})();
