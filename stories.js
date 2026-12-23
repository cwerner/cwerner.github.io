// The texts beside the drawings: opening and closing topics and their details, menu, mouse, touch and keyboard.
import { Scene } from './scene.js';
import { TOPICS } from './drawings.js';
import { mod, ease } from './tools.js';

export class Stories extends Scene {
  constructor(settings) {
    super(settings);
    this.panels = [...document.querySelectorAll('.story:not([hidden])')];
    this.keys = this.panels.map(p => document.querySelector('nav a[href="#' + p.id + '"]'));
    this.keys.forEach((a, k) => a.style.setProperty('--ink', this.panels[k].style.getPropertyValue('--ink')));
    this.detail = null; // the open detail, if any
    document.querySelectorAll('nav a').forEach(a => {
      a.hidden = !this.keys.includes(a);
    });
    this.onWheel = e => {
      if (this.detail && e.target.closest('.story')) return; // reading: let the text scroll
      const n = performance.now();
      if (n < this.cool || Math.abs(e.deltaY) + Math.abs(e.deltaX) < 6) return;
      this.cool = n + 900;
      this.step(e.deltaY + e.deltaX > 0 ? 1 : -1);
    };
    this.onDown = e => {
      this.grab = e.clientX;
    };
    this.onUp = e => {
      if (e.target.closest('button,a,.story') || this.grab == null) return;
      const d = e.clientX - this.grab;
      this.grab = null;
      if (Math.abs(d) > 40) return this.step(d < 0 ? 1 : -1);
      const k = this.hit(e);
      if (k >= 0) this.pick(k);
      else this.release(0);
    };
    this.hold = () => {
      this.free = 0;
    };
    this.letGo = () => {
      if (!this.pin) this.release(1.2);
    };
    this.stay = () => {
      this.pin = true;
    };
  }
  step(d) {
    this.pick(mod(this.state.i + d, TOPICS.length));
  }
  setState(s) {
    if ('shown' in s) this.fold();
    Object.assign(this.state, s);
    this.keys.forEach((a, k) => {
      a.classList.toggle('on', k === this.state.i);
      if (k === this.focus) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }
  // unfold the open story, piece by piece
  story() {
    const on = this.fw > 0.03;
    this.bg.style.opacity = (1 - this.fw * 0.5).toFixed(3);
    this.panels.forEach((p, k) => {
      const mine = on && k === this.state.shown;
      p.classList.toggle('open', mine);
      if (mine) {
        p.style.opacity = this.fw.toFixed(3);
        p.style.pointerEvents = this.focus >= 0 ? 'auto' : 'none';
      }
    });
    if (!on) return;
    const sp = this.sp,
      panel = this.panels[this.state.shown],
      lead = panel.querySelector(':scope > .lead'),
      beats = panel.querySelectorAll(':scope > .beat'),
      links = panel.querySelector(':scope > .links'),
      wait = lead ? 0.5 : 0;
    const show = (e, v) => {
      if (e) {
        e.style.opacity = v.toFixed(3);
        e.style.transform = v < 1 ? `translateY(${((1 - v) * 10).toFixed(1)}px)` : 'none';
      }
    };
    show(panel.querySelector('h2'), ease((sp - 0.4) / 0.6));
    show(lead, ease((sp - 0.8) / 0.7));
    beats.forEach((e, j) => {
      const v = ease((sp - 1.1 - wait - j * 0.85) / 1.1),
        [halo, ink, glint] = e.querySelectorAll('.art path'),
        z = (this.t * 0.16 + j * 0.3) % 1.3;
      for (const p of [halo, ink]) {
        p.setAttribute('stroke-dasharray', `${v.toFixed(4)} 2`);
        p.style.visibility = v > 0 ? 'inherit' : 'hidden';
      }
      glint.setAttribute('stroke-dasharray', '.05 2');
      glint.setAttribute('stroke-dashoffset', (-z).toFixed(4));
      glint.style.visibility = v === 1 && !this.still ? 'inherit' : 'hidden';
      show(e.querySelector('p'), ease((sp - 1.5 - wait - j * 0.85) / 0.6));
    });
    show(links, ease((sp - 1.45 - wait - beats.length * 0.85) / 0.6));
  }
  // connect the page: bottom keys, stories, wheel, swipe and keyboard
  wire() {
    const on = (e, name, f, o) => e.addEventListener(name, f, o),
      mouse = f => e => {
        if (e.pointerType === 'mouse') f(e);
      };
    this.panels.forEach(p => {
      p.querySelectorAll(':scope > .beat .art path').forEach(a => {
        a.setAttribute('pathLength', 1);
        const halo = a.cloneNode(),
          glint = a.cloneNode();
        halo.setAttribute('class', 'halo');
        glint.setAttribute('class', 'glint');
        a.before(halo);
        a.after(glint);
      });
      on(p, 'pointerenter', mouse(this.hold));
      on(p, 'pointerleave', mouse(this.letGo));
      on(p.querySelector('.close'), 'click', () => this.shut());
      p.querySelectorAll('a').forEach(a => on(a, 'click', this.stay));
      // details: every link to one opens it in place of the drawings, and it gets its own way back
      p.querySelectorAll('.detail').forEach(d => {
        const back = document.createElement('a');
        back.className = 'back';
        back.href = '#' + p.id;
        back.textContent = 'Back';
        d.prepend(back);
        on(back, 'click', e => {
          e.preventDefault();
          this.goBack();
        });
        document.querySelectorAll(`.story a[href="#${d.id}"]`).forEach(a => {
          a.classList.add('more');
          on(a, 'click', e => {
            e.preventDefault();
            history.pushState(null, '', '#' + d.id);
            this.unfold(d, a);
          });
        });
      });
    });
    this.keys.forEach((a, k) => {
      on(a, 'click', e => {
        e.preventDefault();
        this.pick(k);
      });
      on(
        a,
        'pointerenter',
        mouse(() => {
          const go = () => {
            if (this.focus !== k) this.pin = false;
            this.look(k);
          };
          clearTimeout(this.rests);
          if (this.focus < 0 || this.focus === k) return go();
          this.free = 0;
          this.rests = setTimeout(go, 350);
        }),
      );
      on(
        a,
        'pointerleave',
        mouse(() => {
          clearTimeout(this.rests);
          if (!this.pin) this.release(2.5);
        }),
      );
      on(a, 'click', () => clearTimeout(this.rests));
    }); // passing over another key on the way to a story does not switch; resting on it does
    on(
      window,
      'wheel',
      e => {
        if (!e.ctrlKey) this.onWheel(e);
      },
      { passive: true },
    );
    on(document, 'pointerdown', this.onDown);
    on(document, 'pointerup', this.onUp);
    on(document, 'keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'Escape') this.detail ? this.goBack() : this.shut();
      else if (e.key === 'ArrowRight') this.step(1);
      else if (e.key === 'ArrowLeft') this.step(-1);
    });
    on(window, 'hashchange', () => this.route());
  }
  // show a detail inside its topic; `from` is the link that was used, so that going back returns there
  unfold(detail, from) {
    const panel = detail.closest('.story');
    this.look(this.panels.indexOf(panel));
    this.fold();
    this.pin = true;
    this.free = 0;
    this.detail = detail;
    this.from = from;
    panel.classList.add('deep');
    detail.classList.add('open');
    panel.scrollTop = 0;
    if (from) detail.querySelector('.back').focus({ preventScroll: true });
  }
  fold() {
    if (!this.detail) return;
    this.detail.classList.remove('open');
    this.detail.closest('.story').classList.remove('deep');
    this.detail = null;
  }
  // from a detail back to its topic
  goBack() {
    const panel = this.detail.closest('.story'),
      from = this.from;
    this.fold();
    history.replaceState(null, '', '#' + panel.id);
    if (from && panel.contains(from)) from.focus({ preventScroll: true });
  }
  pick(k) {
    this.look(k);
    this.fold();
    this.pin = true;
    this.free = 0;
    history.replaceState(null, '', '#' + this.panels[k].id);
  }
  shut() {
    this.release(0);
  }
  // open whatever the address points to: a topic (#research) or one of its details
  route() {
    const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1)),
      panel = target && target.closest('.story');
    if (!this.panels.includes(panel)) return;
    if (target.matches('.detail')) return this.unfold(target);
    this.look(this.panels.indexOf(panel));
    this.fold();
    this.pin = true;
  }
}
