class DrawingBoard {
  constructor({ x = 0, y = 0, size = 280, brush = 20, radius = 20, label = "" } = {}) {
    this.x = x;               // top-left, design coordinates
    this.y = y;
    this.size = size;         // on-screen size; internal buffer is always 280x280
    this.brush = brush;       // brush diameter in internal (280) pixels
    this.radius = radius;     // corner radius in internal pixels
    this.label = label;

    this.RES = 280;
    this.MODEL = 28;
    this.TARGET = 20;
    this.cellSize = size / this.MODEL;   // size of one of the 28x28 input cells on screen

    // pixelDensity(1) so pixel reads are 1:1 even when the sketch uses devicePixelRatio
    this.pg = createGraphics(this.RES, this.RES);
    this.pg.pixelDensity(1);
    this.small = createGraphics(this.MODEL, this.MODEL);
    this.small.pixelDensity(1);

    this.raw = createGraphics(this.MODEL, this.MODEL);
    this.raw.pixelDensity(1);
    this._rawVec = new Array(this.MODEL * this.MODEL).fill(0);

    this.drawing = false;
    this.last = null;
    this._vec = new Array(this.MODEL * this.MODEL).fill(0);
    this._dirty = false;
    this._mat = null;
    this._cells = this._buildCells();
    this.clear();
  }

  // ---------- pointer handling ----------

  contains(mx, my) {
    return mx >= this.x && mx <= this.x + this.size && my >= this.y && my <= this.y + this.size;
  }

  _toLocal(mx, my) {
    const k = this.RES / this.size;
    return { x: (mx - this.x) * k, y: (my - this.y) * k };
  }

  mousePressed(mx, my) {
    if (!this.contains(mx, my)) return false;
    this.drawing = true;
    this.last = this._toLocal(mx, my);
    this.pg.noStroke();
    this.pg.fill(255);
    this.pg.circle(this.last.x, this.last.y, this.brush);
    this._dirty = true;
    return true;
  }

  mouseDragged(mx, my) {
    if (!this.drawing) return false;
    const p = this._toLocal(mx, my);
    this.pg.stroke(255);
    this.pg.strokeWeight(this.brush);
    this.pg.strokeCap(ROUND);
    this.pg.line(this.last.x, this.last.y, p.x, p.y);
    this.last = p;
    this._dirty = true;
    return true;
  }

  mouseReleased() {
    this.drawing = false;
    this.last = null;
  }

  clear() {
    this.pg.background(0);
    this.small.background(0);
    this._vec.fill(0);
    this._mat = null;
    this._dirty = false;
    this.drawing = false;
    this.last = null;
    this.raw.background(0);
    this._rawVec.fill(0);
  }

  isEmpty() {
    this.pg.loadPixels();
    const px = this.pg.pixels;
    for (let i = 0; i < px.length; i += 4) {
      if (px[i] > 30 || px[i + 1] > 30 || px[i + 2] > 30) return false;
    }
    return true;
  }

  // ---------- model input ----------

  // math.js column matrix (784 x 1) with values in [0, 1], row-major pixel order.
  // It is rebuilt only when the drawing changes, so calling it every frame is cheap.
  getInputVector() {
    if (this._dirty) {
      this._process();
      this._dirty = false;
      this._mat = null;
    }
    if (!this._mat) this._mat = math.matrix(this._vec.map((v) => [v]));
    return this._mat;
  }

  // Same values as a plain flat array of 784 numbers.
  getInputArray() {
    this.getInputVector();
    return this._vec;
  }

  // Centers of the 28x28 input cells in design coordinates, in the same order as the vector.
  // Each entry is {x, y}.
  getCellPositions() {
    return this._cells;
  }

  _buildCells() {
    const cells = [];
    for (let r = 0; r < this.MODEL; r++) {
      for (let c = 0; c < this.MODEL; c++) {
        cells.push({ x: this.x + (c + 0.5) * this.cellSize, y: this.y + (r + 0.5) * this.cellSize });
      }
    }
    return cells;
  }

  _process() {
    const R = this.RES, M = this.MODEL;
    this.pg.loadPixels();
    const px = this.pg.pixels;

    let minX = R, maxX = 0, minY = R, maxY = 0, has = false;
    for (let y = 0; y < R; y++) {
      for (let x = 0; x < R; x++) {
        const i = (y * R + x) * 4;
        if (px[i] > 30 || px[i + 1] > 30 || px[i + 2] > 30) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          has = true;
        }
      }
    }

    this.small.background(0);
    if (has) {
      const cw = maxX - minX + 1;
      const ch = maxY - minY + 1;
      const s = this.TARGET / Math.max(cw, ch);
      const sw = cw * s, sh = ch * s;
      this.small.image(this.pg, (M - sw) / 2, (M - sh) / 2, sw, sh, minX, minY, cw, ch);
    }

    this.small.loadPixels();
    const sp = this.small.pixels;
    let total = 0;
    for (let i = 0; i < sp.length; i += 4) total += sp[i];
    if (total / (M * M * 255) > 0.5) {
      for (let i = 0; i < sp.length; i += 4) {
        const v = 255 - sp[i];
        sp[i] = sp[i + 1] = sp[i + 2] = v;
      }
      this.small.updatePixels();
    }

    for (let i = 0; i < M * M; i++) this._vec[i] = sp[i * 4] / 255;

    this.raw.background(0);
    this.raw.image(this.pg, 0, 0, M, M);
    this.raw.loadPixels();
    for (let i = 0; i < M * M; i++) this._rawVec[i] = this.raw.pixels[i * 4] / 255;
  }
  getRawArray() {
    this.getInputVector();   // makes sure _process() has run
    return this._rawVec;
  }

  // ---------- rendering ----------

  draw() {
    push();
    const ctx = drawingContext;
    const r = this.radius * (this.size / this.RES);

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(this.x, this.y, this.size, this.size, r);
    ctx.clip();
    image(this.pg, this.x, this.y, this.size, this.size);
    ctx.restore();

    noFill();
    stroke(48);
    strokeWeight(1);
    rect(this.x, this.y, this.size, this.size, r);

    if (this.label) {
      noStroke();
      fill(255);
      textAlign(CENTER, BOTTOM);
      textSize(16);
      text(this.label, this.x + this.size / 2, this.y - 8);
    }
    pop();
  }

  // Optional: the 28x28 image the model actually receives.
  drawPreview(px, py, size = 84) {
    this.getInputArray();
    push();
    noSmooth();
    image(this.small, px, py, size, size);
    pop();
  }
}



class MatrixBoard {
  /**
   * @param {Object} options
   * @param {number} [options.x=0]                 x of the board's top-left corner (design coords)
   * @param {number} [options.y=0]                 y of the board's top-left corner (design coords)
   * @param {number} [options.rows=28]             number of rows
   * @param {number} [options.cols=28]             number of columns
   * @param {number} [options.cellSize=15]         width/height of each cell (px)
   * @param {number} [options.brushSize=2]         brush radius in cells
   * @param {number} [options.brushStep=0.01]      stroke sampling distance in cells
   * @param {string} [options.backgroundColor="#000000"]  empty cell color
   * @param {string} [options.drawColor="#ffffff"]        fully-drawn cell color
   * @param {string|null} [options.gridLineColor="rgba(255, 255, 255, 0.08)"] grid line color (null = no lines)
   * @param {string} [options.label=""]            optional label drawn above the board
   * @param {boolean} [options.enabled=true]       if false, board ignores input
   */
  constructor(options = {}) {
    const o = options;

    // Layout
    this.x = o.x ?? 0;
    this.y = o.y ?? 0;
    this.rows = o.rows ?? 28;
    this.cols = o.cols ?? 28;
    this.cellSize = o.cellSize ?? 15;

    // Brush
    this.brushSize = o.brushSize ?? 2;
    this.brushStep = o.brushStep ?? 0.01;

    // Appearance
    this.backgroundColor = o.backgroundColor ?? "#000000";
    this.drawColor = o.drawColor ?? "#ffffff";
    this.gridLineColor = o.gridLineColor === undefined ? "rgba(255, 255, 255, 0.08)" : o.gridLineColor;
    this.label = o.label ?? "";
    this.enabled = o.enabled ?? true;

    // State
    this.matrix = null;        // math.js matrix (rows x cols)
    this.isDrawing = false;
    this.lastX = null;
    this.lastY = null;
    this.cellPositions = [];

    // p5 colors (p5's color() must be called after the canvas exists,
    // so create the board inside setup() or later)
    this.bgCol = color(this.backgroundColor);
    this.fgCol = color(this.drawColor);

    this.buildCellPositions();
    this.clear();
  }

  // -------------------------------------------------------------------------
  // Configuration setters (each keeps internal data consistent)
  // -------------------------------------------------------------------------
  setPosition(x, y) {
    this.x = x;
    this.y = y;
    this.buildCellPositions();
  }

  setCellSize(size) {
    this.cellSize = size;
    this.buildCellPositions();
  }

  setBrushSize(size) {
    this.brushSize = size;
  }

  setColors(backgroundColor, drawColor) {
    if (backgroundColor !== undefined) {
      this.backgroundColor = backgroundColor;
      this.bgCol = color(backgroundColor);
    }
    if (drawColor !== undefined) {
      this.drawColor = drawColor;
      this.fgCol = color(drawColor);
    }
  }

  /** Change grid dimensions (this clears the board). */
  setGridSize(rows, cols) {
    this.rows = rows;
    this.cols = cols;
    this.buildCellPositions();
    this.clear();
  }

  get width() {
    return this.cols * this.cellSize;
  }

  get height() {
    return this.rows * this.cellSize;
  }

  // -------------------------------------------------------------------------
  // Rendering
  // -------------------------------------------------------------------------
  draw() {
    push();

    if (this.gridLineColor) {
      stroke(this.gridLineColor);
      strokeWeight(1);
    } else {
      noStroke();
    }

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const value = this.matrix.get([r, c]);
        fill(lerpColor(this.bgCol, this.fgCol, value));
        rect(this.x + c * this.cellSize, this.y + r * this.cellSize, this.cellSize, this.cellSize);
      }
    }

    if (this.label) {
      noStroke();
      fill(255);
      textSize(16);
      textAlign(LEFT, BOTTOM);
      text(this.label, this.x, this.y - 8);
    }

    pop();
  }

  // -------------------------------------------------------------------------
  // Input handling
  // Pass in coordinates in the same space the board is drawn in
  // (i.e. your design coordinates: mx(), my() in sketch.js).
  // -------------------------------------------------------------------------
  mousePressed(px, py) {
    if (!this.enabled) return false;
    if (this.contains(px, py)) {
      this.isDrawing = true;
      this.lastX = px;
      this.lastY = py;
      this.stampBrush(px, py);
      return true;
    }
    return false;
  }

  mouseDragged(px, py) {
    if (!this.enabled || !this.isDrawing) return false;
    this.drawStroke(this.lastX, this.lastY, px, py);
    this.lastX = px;
    this.lastY = py;
    return true;
  }

  mouseReleased() {
    this.isDrawing = false;
    this.lastX = this.lastY = null;
  }

  // -------------------------------------------------------------------------
  // Drawing helpers
  // -------------------------------------------------------------------------
  contains(px, py) {
    return (
      px >= this.x && px < this.x + this.width &&
      py >= this.y && py < this.y + this.height
    );
  }

  drawStroke(x0, y0, x1, y1) {
    const distPx = dist(x0, y0, x1, y1);
    const steps = max(1, ceil(distPx / (this.brushStep * this.cellSize)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      this.stampBrush(lerp(x0, x1, t), lerp(y0, y1, t));
    }
  }

  stampBrush(px, py) {
    const gx = (px - this.x) / this.cellSize;
    const gy = (py - this.y) / this.cellSize;

    const rMin = max(0, floor(gy - this.brushSize));
    const rMax = min(this.rows - 1, ceil(gy + this.brushSize));
    const cMin = max(0, floor(gx - this.brushSize));
    const cMax = min(this.cols - 1, ceil(gx + this.brushSize));

    for (let r = rMin; r <= rMax; r++) {
      for (let c = cMin; c <= cMax; c++) {
        const d = dist(c + 0.5, r + 0.5, gx, gy);
        if (d > this.brushSize) continue;

        const ratio = d / this.brushSize;
        const intensity = 1 - ratio * ratio;
        const current = this.matrix.get([r, c]);
        if (intensity > current) {
          this.matrix.set([r, c], constrain(intensity, 0, 1));
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // Public utilities
  // -------------------------------------------------------------------------
  clear() {
    this.matrix = math.zeros(this.rows, this.cols);
  }

  /** Plain JS 2D array (rows x cols). */
  getMatrix() {
    return this.matrix.toArray();
  }

  /** Cloned math.js matrix (rows x cols). */
  getMathMatrix() {
    return this.matrix.clone();
  }

  /** Column vector (rows*cols x 1), e.g. [784, 1] for a 28x28 board. */
  getInputVector() {
    return math.reshape(math.flatten(this.matrix), [this.rows * this.cols, 1]);
  }

  /** Load values into the board from a 2D array (rows x cols) of 0..1 values. */
  setMatrix(array2d) {
    this.matrix = math.matrix(array2d);
  }

  buildCellPositions() {
    this.cellPositions = [];
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const cx = this.x + c * this.cellSize;
        const cy = this.y + r * this.cellSize;
        this.cellPositions.push({
          index: r * this.cols + c,
          row: r,
          col: c,
          x: cx,
          y: cy,
          centerX: cx + this.cellSize / 2,
          centerY: cy + this.cellSize / 2,
        });
      }
    }
  }

  getCellPositions() {
    return this.cellPositions.map((cell) => ({ ...cell }));
  }
}

// Slice channel f from A, normalize it, and draw it on the given board
function show_map(board, A, f, signed = false) {
    board.setMatrix(feature_map(A, f, signed));
    board.draw();
}

// Pick one channel from [H][W][F] and scale it to 0..1 for the board
function feature_map(A, f, signed = false) {
    const m = A.map(row => row.map(pix => pix[f]));

    if (signed) {
        let maxAbs = 0;
        for (const row of m) for (const v of row) maxAbs = Math.max(maxAbs, Math.abs(v));
        return maxAbs > 0
            ? m.map(row => row.map(v => 0.5 + v / (2 * maxAbs)))
            : m.map(row => row.map(() => 0.5));
    }

    let max = 0;
    for (const row of m) for (const v of row) max = Math.max(max, v);
    return max > 0 ? m.map(row => row.map(v => v / max)) : m;
}