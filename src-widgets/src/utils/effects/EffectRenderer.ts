import type { EffectConfig } from './effectConfig';

/** Frames per second: enough for slow particles and easy on wall tablets */
const FPS = 30;
/** Fast movements (rain, matrix) stutter at 30 fps */
const FPS_FAST = 45;
/** Area the particle count of an effect refers to */
const REFERENCE_AREA = 1280 * 800;
const MAX_PARTICLES = 600;
const MAX_PIXEL_RATIO = 1.5;
/** Canvas resolution of soft full-area effects: they have no sharp edges */
const SOFT_SCALE = 0.2;
/** Waves have an edge, but a half resolution is still smooth enough */
const WAVE_SCALE = 0.5;
const MAX_WAVES = 8;
const MAX_GRID_LINES = 60;
/** Rows of the grid floor */
const GRID_ROWS = 14;

interface Particle {
    x: number;
    y: number;
    size: number;
    /** 0.6..1, small particles are slower, which looks like depth */
    depth: number;
    rotation: number;
    spin: number;
    phase: number;
    sprite: number;
    heading: number;
}

interface Column {
    x: number;
    /** Position of the head in rows */
    head: number;
    speed: number;
    chars: string[];
}

const random = (min: number, max: number): number => min + Math.random() * (max - min);

/** Resolves `var(--iw-...)` and color names to a value a canvas understands */
export function resolveColor(color: string, context: Element): string {
    const probe = document.createElement('span');
    probe.style.color = color;
    if (!probe.style.color) {
        return '#ffffff';
    }
    probe.style.display = 'none';
    context.appendChild(probe);
    const result = getComputedStyle(probe).color;
    probe.remove();
    return result || '#ffffff';
}

/** Draws one effect onto a canvas that fills its parent element */
export class EffectRenderer {
    private readonly canvas: HTMLCanvasElement;
    private readonly context: CanvasRenderingContext2D | null;
    private readonly config: EffectConfig;
    private particles: Particle[] = [];
    private columns: Column[] = [];
    private sprites: HTMLCanvasElement[] = [];
    private colors: string[] = [];
    private image: HTMLImageElement | null = null;
    private width = 0;
    private height = 0;
    private frame = 0;
    private last = 0;
    private time = 0;
    private paused = false;

    constructor(canvas: HTMLCanvasElement, config: EffectConfig) {
        this.canvas = canvas;
        this.config = config;
        this.context = canvas.getContext('2d');
        this.colors = this.readColors();
        if (config.kind === 'particles' && config.shape === 'image' && config.image) {
            this.image = new Image();
            this.image.src = config.image;
        }
        this.createSprites();
        this.frame = requestAnimationFrame(this.tick);
    }

    destroy(): void {
        cancelAnimationFrame(this.frame);
        this.frame = 0;
        this.particles = [];
        this.columns = [];
        this.sprites = [];
    }

    /** A hidden effect keeps its particles but draws nothing */
    setPaused(paused: boolean): void {
        this.paused = paused;
    }

    /** Theme variables may have changed: pick up their new values */
    refreshColors(): void {
        const colors = this.readColors();
        if (colors.join() !== this.colors.join()) {
            this.colors = colors;
            this.createSprites();
        }
    }

    private readColors(): string[] {
        const parent = this.canvas.parentElement || document.body;
        return this.config.colors.map(color => resolveColor(color, parent));
    }

    private readonly tick = (now: number): void => {
        this.frame = requestAnimationFrame(this.tick);
        if (this.paused) {
            this.last = now;
            return;
        }
        const fps = this.config.speed > 150 || this.config.kind === 'warp' ? FPS_FAST : FPS;
        const elapsed = now - this.last;
        // small tolerance, otherwise frames are skipped on 60 Hz displays
        if (elapsed < 1000 / fps - 2) {
            return;
        }
        this.last = now;
        // after a pause (hidden tab) the particles must not jump
        const seconds = Math.min(0.1, elapsed / 1000);
        this.time += seconds;
        if (this.resize()) {
            this.draw(seconds);
        }
    };

    /** Adapts the canvas to the size of its element; false while it has none */
    private resize(): boolean {
        const width = this.canvas.clientWidth;
        const height = this.canvas.clientHeight;
        if (!width || !height || !this.context) {
            return false;
        }
        if (width === this.width && height === this.height) {
            return true;
        }
        this.width = width;
        this.height = height;
        const { kind } = this.config;
        const ratio =
            kind === 'aurora' || kind === 'gradient'
                ? SOFT_SCALE
                : kind === 'waves'
                  ? WAVE_SCALE
                  : Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio || 1);
        this.canvas.width = Math.max(1, Math.round(width * ratio));
        this.canvas.height = Math.max(1, Math.round(height * ratio));
        this.context.setTransform(ratio, 0, 0, ratio, 0, 0);
        this.populate();
        return true;
    }

    private populate(): void {
        const { config, width, height } = this;
        if (config.kind === 'matrix') {
            const cell = config.sizeMax;
            this.columns = [];
            for (let x = 0; x < width; x += cell) {
                if (Math.random() * 100 < config.count) {
                    this.columns.push(this.createColumn(x, random(-config.trail, height / cell)));
                }
            }
            return;
        }
        let count = config.count;
        if (config.kind === 'particles' || config.kind === 'warp') {
            // small areas (a single tile) still need a few particles
            count = Math.round(config.count * Math.max(0.2, (width * height) / REFERENCE_AREA));
            count = config.count ? Math.min(MAX_PARTICLES, Math.max(1, count)) : 0;
        } else if (config.kind === 'waves') {
            count = Math.min(MAX_WAVES, config.count);
        } else if (config.kind === 'grid' || config.kind === 'scanlines') {
            count = 0;
        }
        this.particles = Array.from({ length: count }, () => this.createParticle());
        if (config.kind === 'warp') {
            this.particles.forEach(p => this.resetStar(p, random(0.05, 1)));
        }
    }

    private createParticle(): Particle {
        const { config } = this;
        const size = random(config.sizeMin, config.sizeMax);
        const range = config.sizeMax - config.sizeMin;
        return {
            x: random(0, this.width),
            y: random(0, this.height),
            size,
            depth: range > 0 ? 0.6 + (0.4 * (size - config.sizeMin)) / range : random(0.8, 1),
            rotation: config.spin ? random(0, Math.PI * 2) : 0,
            spin: (random(-config.spin, config.spin) * Math.PI) / 180,
            phase: random(0, Math.PI * 2),
            sprite: Math.floor(Math.random() * 1000),
            heading: random(0, Math.PI * 2),
        };
    }

    /** A star of the warp: x and y in -1..1, `depth` is the distance (1 = far away, 0 = at the viewer) */
    private resetStar(p: Particle, depth: number): void {
        p.x = random(-1, 1);
        p.y = random(-1, 1);
        p.depth = depth;
    }

    private createColumn(x: number, head: number): Column {
        const { config } = this;
        const chars = Array.from(config.chars || '01');
        return {
            x,
            head,
            speed: (config.speed / config.sizeMax) * random(0.5, 1.3),
            chars: Array.from({ length: config.trail }, () => chars[Math.floor(Math.random() * chars.length)]),
        };
    }

    /** Pre-rendered images of the particles: glow and emojis are expensive to draw every frame */
    private createSprites(): void {
        const { config } = this;
        this.sprites = [];
        if (config.kind !== 'particles' || config.shape === 'line' || config.shape === 'image') {
            return;
        }
        const size = Math.ceil(config.sizeMax * MAX_PIXEL_RATIO);
        const glow = Math.ceil(config.glow * MAX_PIXEL_RATIO);
        const total = size + glow * 2 + 4;
        const variants = config.shape === 'text' ? Array.from(config.chars || '❄') : this.colors;
        this.sprites = variants.map((variant, index) => {
            const sprite = document.createElement('canvas');
            sprite.width = total;
            sprite.height = total;
            const context = sprite.getContext('2d')!;
            const color = config.shape === 'text' ? this.colors[index % this.colors.length] : variant;
            context.translate(total / 2, total / 2);
            context.fillStyle = color;
            context.strokeStyle = color;
            if (glow) {
                context.shadowColor = color;
                context.shadowBlur = glow;
            }
            const half = size / 2;
            context.beginPath();
            switch (config.shape) {
                case 'ring':
                    context.lineWidth = Math.max(1, size / 14);
                    context.arc(0, 0, half - context.lineWidth, 0, Math.PI * 2);
                    context.stroke();
                    // highlight that makes it a bubble
                    context.beginPath();
                    context.arc(-half * 0.35, -half * 0.35, half * 0.14, 0, Math.PI * 2);
                    context.fill();
                    break;
                case 'rect':
                    context.fillRect(-half, -half * 0.55, size, size * 0.55);
                    break;
                case 'flake':
                    context.lineWidth = Math.max(1, size / 12);
                    context.lineCap = 'round';
                    for (let arm = 0; arm < 6; arm++) {
                        context.moveTo(0, 0);
                        context.lineTo(0, -half + 1);
                        context.moveTo(0, -half * 0.55);
                        context.lineTo(half * 0.25, -half * 0.8);
                        context.moveTo(0, -half * 0.55);
                        context.lineTo(-half * 0.25, -half * 0.8);
                        context.stroke();
                        context.rotate(Math.PI / 3);
                        context.beginPath();
                    }
                    break;
                case 'text':
                    context.font = `${size * 0.85}px sans-serif`;
                    context.textAlign = 'center';
                    context.textBaseline = 'middle';
                    context.fillText(variant, 0, 0);
                    break;
                default:
                    context.arc(0, 0, half, 0, Math.PI * 2);
                    context.fill();
            }
            return sprite;
        });
    }

    private draw(seconds: number): void {
        const context = this.context!;
        context.clearRect(0, 0, this.width, this.height);
        context.globalAlpha = 1;
        switch (this.config.kind) {
            case 'matrix':
                this.drawMatrix(context, seconds);
                break;
            case 'aurora':
                this.drawAurora(context);
                break;
            case 'gradient':
                this.drawGradient(context);
                break;
            case 'waves':
                this.drawWaves(context);
                break;
            case 'grid':
                this.drawGrid(context);
                break;
            case 'warp':
                this.drawWarp(context, seconds);
                break;
            case 'scanlines':
                this.drawScanlines(context);
                break;
            default:
                this.drawParticles(context, seconds);
        }
    }

    private drawParticles(context: CanvasRenderingContext2D, seconds: number): void {
        const { config, width, height } = this;
        const margin = config.sizeMax + config.sway + config.glow;
        const wrap = (value: number, max: number): number =>
            value > max + margin ? -margin : value < -margin ? max + margin : value;

        this.particles.forEach(p => {
            const speed = config.speed * p.depth;
            let vx = 0;
            let vy = 0;
            switch (config.direction) {
                case 'up':
                    vx = config.wind;
                    vy = -speed;
                    break;
                case 'left':
                    vx = -speed;
                    vy = config.wind;
                    break;
                case 'right':
                    vx = speed;
                    vy = config.wind;
                    break;
                case 'none':
                    // wander around
                    p.heading += random(-2, 2) * seconds;
                    vx = Math.cos(p.heading) * speed + config.wind;
                    vy = Math.sin(p.heading) * speed;
                    break;
                default:
                    vx = config.wind;
                    vy = speed;
            }
            p.x = wrap(p.x + vx * seconds, width);
            p.y = wrap(p.y + vy * seconds, height);
            p.rotation += p.spin * seconds;

            const swing = config.sway ? Math.sin(this.time * 1.2 * p.depth + p.phase) * config.sway : 0;
            const horizontal = config.direction === 'left' || config.direction === 'right';
            const x = p.x + (horizontal ? 0 : swing);
            const y = p.y + (horizontal ? swing : 0);
            const blink = config.twinkle * (0.5 + 0.5 * Math.sin(this.time * 2.2 * p.depth + p.phase * 3));
            context.globalAlpha = config.opacity * (1 - blink);

            if (config.shape === 'line') {
                const length = Math.hypot(vx, vy) || 1;
                context.strokeStyle = this.colors[p.sprite % this.colors.length];
                context.lineWidth = 1.5 * p.depth;
                context.beginPath();
                context.moveTo(x, y);
                context.lineTo(x - (vx / length) * p.size, y - (vy / length) * p.size);
                context.stroke();
                return;
            }

            const source = config.shape === 'image' ? this.image : this.sprites[p.sprite % this.sprites.length];
            if (!source || (source instanceof HTMLImageElement && !source.naturalWidth)) {
                return;
            }
            // sprites contain the glow around the shape, which must not shrink the shape itself
            const draw =
                config.shape === 'image'
                    ? p.size
                    : (p.size * source.width) / Math.ceil(config.sizeMax * MAX_PIXEL_RATIO);
            context.save();
            context.translate(x, y);
            if (p.rotation) {
                context.rotate(p.rotation);
            }
            if (config.shape === 'rect') {
                // flipping paper
                context.scale(1, Math.cos(this.time * 3 * p.depth + p.phase));
            }
            context.drawImage(source, -draw / 2, -draw / 2, draw, draw);
            context.restore();
        });
    }

    private drawMatrix(context: CanvasRenderingContext2D, seconds: number): void {
        const { config, height } = this;
        const cell = config.sizeMax;
        const rows = height / cell;
        const chars = Array.from(config.chars || '01');
        const tail = this.colors[0];
        const head = this.colors[1] || tail;
        context.font = `${cell}px monospace`;
        context.textBaseline = 'top';
        this.columns.forEach((column, index) => {
            const before = Math.floor(column.head);
            column.head += column.speed * seconds;
            const row = Math.floor(column.head);
            if (row !== before) {
                column.chars.pop();
                column.chars.unshift(chars[Math.floor(Math.random() * chars.length)]);
            }
            if (row - config.trail > rows) {
                this.columns[index] = this.createColumn(column.x, random(-rows, 0));
                return;
            }
            column.chars.forEach((char, i) => {
                const y = (row - i) * cell;
                if (y < -cell || y > height) {
                    return;
                }
                context.globalAlpha = config.opacity * (1 - i / config.trail);
                context.fillStyle = i === 0 ? head : tail;
                context.fillText(char, column.x, y);
            });
        });
    }

    private drawAurora(context: CanvasRenderingContext2D): void {
        const { config, width, height } = this;
        const span = Math.max(width, height);
        this.particles.forEach((p, i) => {
            const t = this.time * (config.speed / 200) * p.depth;
            const x = width * (0.5 + 0.45 * Math.sin(t + p.phase));
            const y = height * (0.5 + 0.4 * Math.cos(t * 0.8 + p.heading));
            const percent = config.sizeMin + ((config.sizeMax - config.sizeMin) * (p.sprite % 100)) / 100;
            const radius = (span * percent) / 100;
            const color = this.colors[i % this.colors.length];
            const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
            gradient.addColorStop(0, color);
            gradient.addColorStop(1, 'rgba(0,0,0,0)');
            context.globalAlpha = config.opacity;
            context.fillStyle = gradient;
            context.fillRect(0, 0, width, height);
        });
    }

    /** Layers of waves, the first one in the back; they move against each other */
    private drawWaves(context: CanvasRenderingContext2D): void {
        const { config, width, height } = this;
        const count = this.particles.length;
        const level = (height * config.sizeMax) / 100;
        const step = Math.max(4, width / 120);
        this.particles.forEach((p, i) => {
            const front = count > 1 ? i / (count - 1) : 0.5;
            // the waves in front lie lower, are higher and have shorter waves
            const base = height - level + front * level * 0.25;
            const amplitude = ((height * config.sizeMin) / 100) * (0.7 + 0.6 * front);
            const wavelength = width / (1.2 + front * 1.4);
            const k = (Math.PI * 2) / wavelength;
            const shift = this.time * config.speed * k * (i % 2 ? -1 : 1) * (0.7 + 0.3 * front);
            context.beginPath();
            context.moveTo(0, height);
            for (let x = 0; x <= width + step; x += step) {
                const y =
                    base +
                    Math.sin(k * x + shift + p.phase) * amplitude +
                    Math.sin(2.3 * k * x - shift * 0.7) * amplitude * 0.3;
                context.lineTo(x, y);
            }
            context.lineTo(width, height);
            context.closePath();
            context.globalAlpha = config.opacity;
            context.fillStyle = this.colors[i % this.colors.length];
            context.fill();
        });
    }

    /** Synthwave: a floor grid that comes towards the viewer, optionally with a sun on the horizon */
    private drawGrid(context: CanvasRenderingContext2D): void {
        const { config, width, height } = this;
        const horizon = (height * config.sizeMax) / 100;
        const centre = width / 2;
        const color = this.colors[0];
        if (this.colors.length > 1) {
            const radius = Math.min(width * 0.25, height * 0.3);
            const sun = context.createLinearGradient(0, horizon - radius, 0, horizon);
            sun.addColorStop(0, this.colors[1]);
            sun.addColorStop(1, this.colors[2] || this.colors[1]);
            context.save();
            context.beginPath();
            context.rect(0, 0, width, horizon);
            context.clip();
            context.globalAlpha = config.opacity;
            context.fillStyle = sun;
            context.beginPath();
            context.arc(centre, horizon, radius, 0, Math.PI * 2);
            context.fill();
            context.restore();
        }
        // the floor gets a faint tint of the lines
        const floor = context.createLinearGradient(0, horizon, 0, height);
        floor.addColorStop(0, 'rgba(0,0,0,0)');
        floor.addColorStop(1, color);
        context.globalAlpha = config.opacity * 0.18;
        context.fillStyle = floor;
        context.fillRect(0, horizon, width, height - horizon);

        context.strokeStyle = color;
        context.lineWidth = config.sizeMin;
        if (config.glow) {
            context.shadowColor = color;
            context.shadowBlur = config.glow;
        }
        const lines = Math.min(MAX_GRID_LINES, Math.max(2, config.count));
        context.globalAlpha = config.opacity;
        context.beginPath();
        for (let i = 0; i <= lines; i++) {
            context.moveTo(centre, horizon);
            context.lineTo(centre + (i / lines - 0.5) * width * 2.4, height);
        }
        context.stroke();
        const offset = (this.time * config.speed) / 60;
        for (let row = 0; row < GRID_ROWS; row++) {
            const depth = (row + (offset % 1)) / GRID_ROWS;
            const y = horizon + (height - horizon) * depth ** 2.2;
            // the lines fade out towards the horizon
            context.globalAlpha = config.opacity * Math.min(1, depth * 2.5);
            context.beginPath();
            context.moveTo(0, y);
            context.lineTo(width, y);
            context.stroke();
        }
        context.shadowBlur = 0;
    }

    /** Stars that fly towards the viewer */
    private drawWarp(context: CanvasRenderingContext2D, seconds: number): void {
        const { config, width, height } = this;
        const reach = Math.max(width, height) * 0.3;
        const fall = (config.speed / 400) * seconds;
        const streak = Math.max(0.004, (config.speed / 400) * 0.05);
        if (config.glow) {
            context.shadowColor = this.colors[0];
            context.shadowBlur = config.glow;
        }
        context.lineCap = 'round';
        this.particles.forEach(p => {
            p.depth -= fall;
            const near = p.depth - 0 > 0.02 ? p.depth : 0.02;
            const sx = width / 2 + (p.x / near) * reach * 0.12;
            const sy = height / 2 + (p.y / near) * reach * 0.12;
            if (p.depth <= 0.02 || sx < -20 || sx > width + 20 || sy < -20 || sy > height + 20) {
                this.resetStar(p, 1);
                return;
            }
            const far = Math.min(1.2, near + streak);
            const fx = width / 2 + (p.x / far) * reach * 0.12;
            const fy = height / 2 + (p.y / far) * reach * 0.12;
            const closeness = 1 - near;
            context.globalAlpha = config.opacity * Math.min(1, closeness * 1.6);
            context.strokeStyle = this.colors[p.sprite % this.colors.length];
            context.lineWidth = config.sizeMin + (config.sizeMax - config.sizeMin) * closeness;
            context.beginPath();
            context.moveTo(fx, fy);
            context.lineTo(sx, sy);
            context.stroke();
        });
        context.shadowBlur = 0;
    }

    /** Old monitor: fine lines, a light band that runs over the screen and a slight flicker */
    private drawScanlines(context: CanvasRenderingContext2D): void {
        const { config, width, height } = this;
        const spacing = Math.max(config.sizeMax, config.sizeMin + 1);
        const flicker = config.twinkle * (0.5 + 0.5 * Math.sin(this.time * 47) * Math.sin(this.time * 13));
        context.globalAlpha = config.opacity * (1 - flicker);
        context.fillStyle = this.colors[0];
        context.beginPath();
        for (let y = 0; y < height; y += spacing) {
            context.rect(0, y, width, config.sizeMin);
        }
        context.fill();
        if (config.speed > 0) {
            const band = height * 0.18;
            const top = ((this.time * config.speed) % (height + band)) - band;
            const light = context.createLinearGradient(0, top, 0, top + band);
            light.addColorStop(0, 'rgba(255,255,255,0)');
            light.addColorStop(0.5, this.colors[1] || '#ffffff');
            light.addColorStop(1, 'rgba(255,255,255,0)');
            context.globalAlpha = config.opacity * 0.35;
            context.fillStyle = light;
            context.fillRect(0, top, width, band);
        }
    }

    private drawGradient(context: CanvasRenderingContext2D): void {
        const { config, width, height } = this;
        const angle = (this.time * config.speed * Math.PI) / 180;
        const radius = Math.hypot(width, height) / 2;
        const dx = Math.cos(angle) * radius;
        const dy = Math.sin(angle) * radius;
        const gradient = context.createLinearGradient(width / 2 - dx, height / 2 - dy, width / 2 + dx, height / 2 + dy);
        this.colors.forEach((color, i) =>
            gradient.addColorStop(this.colors.length > 1 ? i / (this.colors.length - 1) : 0, color),
        );
        context.globalAlpha = config.opacity;
        context.fillStyle = gradient;
        context.fillRect(0, 0, width, height);
    }
}
