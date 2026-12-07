class Model_6 {
    constructor(para) {
        this.Z1 = null;
        this.C1 = null;
        this.A1 = null;
        this.Z2 = null;
        this.A2 = null;
        this.Z3 = null;
        this.A3 = null;
        this.Z4 = null;
        this.raw = null;
        this.probs = null;

        this.K1 = math.matrix(para.K1);
        this.b1 = math.matrix(para.b1);

        this.L2 = math.matrix(para.L2);
        this.b2 = math.matrix(para.b2);

        this.L3 = math.matrix(para.L3);
        this.b3 = math.matrix(para.b3);

        this.L4 = math.matrix(para.L4);
        this.b4 = math.matrix(para.b4);

        this.L1_n = [];
		this.L2_n = [];
		this.L3_n = [];
		this.ang = 120;
		this.r = 20;

		this.dot_pos = 6;
		this.dot_num = 3;

		let y1 = 200, y2 = 200, y3 = 180;
		for (let i = 0; i < 15; i++) {this.L1_n.push([900,  y1]);y1 += 40;}

		for (let i = 0; i < 15; i++) {this.L2_n.push([1050,  y2]);y2 += 40;}

		for (let i = 0; i < 10; i++) { this.L3_n.push([1200, y3]); y3 += 65;}

        // Which of the 8 filters to display
        this.filter = 0;
        this.featureBoards = [];

        this.featureBoards = [];  // conv output, before ReLU   (26x26)
		this.reluBoards = [];     // after ReLU                 (26x26)
		this.poolBoards = [];     // after max pooling          (13x13)

		let Y = 160;
		for (let i = 0; i < 8; i++) {
		    this.featureBoards.push(new MatrixBoard({
		        x: 460, y: Y, rows: 26, cols: 26, cellSize: 3,
		        gridLineColor: null, enabled: false
		    }));
		    this.reluBoards.push(new MatrixBoard({
		        x: 560, y: Y, rows: 26, cols: 26, cellSize: 3,
		        gridLineColor: null, enabled: false
		    }));
		    this.poolBoards.push(new MatrixBoard({
		        x: 730, y: Y+20, rows: 13, cols: 13, cellSize: 3,
		        gridLineColor: null, enabled: false
		    }));
		    Y += 80;
		}
    }

    draw(X1, cell_pos, show_shadow, show_lines, show_labels) {
        const x = math.reshape(math.flatten(X1), [28, 28]).toArray
            ? math.reshape(math.flatten(X1), [28, 28]).toArray()
            : math.reshape(math.flatten(X1), [28, 28]);

        // Conv block: (28,28) -> (26,26,8) -> (13,13,8)
        this.Z1 = this.conv2d(x, this.K1, this.b1);
        this.C1 = math.map(this.Z1, x => Math.max(0, x));
        this.A1 = this.maxPool(this.C1);

        // Dense block
        const a1 = this.flatten(this.A1);

        this.Z2 = math.add(
		  math.multiply(this.L2, a1),
		  this.b2
		  );

        this.A2 = math.map(this.Z2, x => Math.max(0, x));
        this.A2_data = this.A2.toArray();

        this.Z3 = this.Z3 = math.add(
		  math.multiply(this.L3, this.A2),
		  this.b3
		  );

        this.A3 = math.map(this.Z3, x => Math.max(0, x));
        this.A3_data = this.A3.toArray();

        this.Z4 = math.add(
		  math.multiply(this.L4, this.A3),
		  this.b4
		  );

        this.A4 = this.softmax(math.flatten(this.Z4));
        this.A4_data = this.A4.toArray();
        ///////////////////////////////////////////////////////////////////////////////////////////////
        const rawX = this.raw ? math.reshape(this.raw, [28, 28]) : x;
		const empty = rawX.every(row => row.every(v => v === 0));
		if (empty) {
		    for (let i = 0; i < 8; i++) {
		        for (const board of [this.featureBoards[i], this.reluBoards[i], this.poolBoards[i]]) {
		            board.clear();
		            board.draw();
		        }
		    }
		} else {
		    const rawZ1 = this.conv2d(rawX, this.K1, this.b1);                // before ReLU
		    const rawC1 = math.map(rawZ1, x => Math.max(0, x));               // after ReLU
		    const rawA1 = this.maxPool(rawC1);                                // after max pooling

		    for (let i = 0; i < 8; i++) {
		        this.showMap(this.featureBoards[i], rawZ1, i, true);
		        this.showMap(this.reluBoards[i], rawC1, i);
		        this.showMap(this.poolBoards[i], rawA1, i);
		    }
		}
		////////////////////////////////////////////////////////////////////////////////////////////////////

		push();
		if(show_labels){
			noFill();
			stroke(config.labels.shape_color);
			strokeWeight(config.labels.stroke_size);
			rect(850,145,260,700,20,0,20,0);
			rect(450,145,200,700,0,20,0,20);
			rect(720,175,60,610,0,20,20,20);
		}
		pop();

		push();

		shadow(config.shadow.blur, config.shadow.color, config.shadow.x_offset, config.shadow.y_offset, show_shadow);
		
		stroke(config.hidden_layer.stroke_color);
  		strokeWeight(config.hidden_layer.stroke_size);

		push();
		fill(config.first_hidden_layer.layer_color);
		rect(this.L1_n[0][0]-70/2,150,70,640,20,20,20,20);
		pop();

		push();
		fill(config.second_hidden_layer.layer_color);
		rect(this.L2_n[0][0]-70/2,150,70,640,20,20,20,20);
		pop();

		pop();

		// Connections
		if(!empty && show_lines){
			push();
			for(let i=0;i<this.L2_n.length;i++){
			  for(let j=0;j<this.L1_n.length;j++){
			    let c2 = map(this.A3_data[i][0],0,0.8,0,1);
			    stroke(
				    lerpColor(
				        color(config.first_connection.deactive_connection_color),
				        color(config.first_connection.active_connection_color),
				        c2
				    )
				);
			    strokeWeight(config.first_connection.connection_stroke_size);
			    line(this.L1_n[j][0],this.L1_n[j][1],this.L2_n[i][0],this.L2_n[i][1]);
			  }
			}
			pop();

			push();
			for(let i=0;i<this.L2_n.length;i++){
			  for(let j=0;j<this.L3_n.length;j++){
			    let c3 = map(this.A4_data[j],0,0.8,0,1);
			    stroke(
				    lerpColor(
				        color(config.second_connection.deactive_connection_color),
				        color(config.second_connection.active_connection_color),
				        c3
				    )
				);
				strokeWeight(config.second_connection.connection_stroke_size);
			    line(this.L3_n[j][0],this.L3_n[j][1],this.L2_n[i][0],this.L2_n[i][1]);
			  }
			}
			pop();
		}

		// neurons_color_values
		push();

		shadow(config.shadow.blur, config.shadow.color, config.shadow.x_offset, config.shadow.y_offset, show_shadow);

		push();
		for(let i=0;i<this.L1_n.length;i++){
			if((i>=this.dot_pos) && i<=(this.dot_pos+this.dot_num-1)){
				stroke(color(config.first_hidden_layer.neuron_stroke_color));
				strokeWeight(config.first_hidden_layer.neuron_stroke_size);
				fill(0);
				circle(this.L1_n[i][0],this.L1_n[i][1],10)
			}else{
				rectMode(CENTER,CENTER);
				let c1 = map(this.A2_data[i],0,12,0,1);
				stroke(color(config.first_hidden_layer.neuron_stroke_color));
				strokeWeight(config.first_hidden_layer.neuron_stroke_size);
				fill(
				    lerpColor(
				        color(config.first_hidden_layer.min_neuron_color),
				        color(config.first_hidden_layer.max_neuron_color),
				        c1
				    )
				);
				rect(this.L1_n[i][0],this.L1_n[i][1],40,30,20,0,20,0);

				push();
				noStroke();
				textSize(10);
				textAlign(CENTER, CENTER);
				fill(color(config.first_hidden_layer.neuron_value_color));
				text(this.A2_data[i][0].toFixed(3),this.L1_n[i][0],this.L1_n[i][1]);
				pop();
			}
		}
		pop();

		push();
		for(let i=0;i<this.L2_n.length;i++){
		  	if((i>=this.dot_pos) && i<=(this.dot_pos+this.dot_num-1)){
				stroke(color(config.second_hidden_layer.neuron_stroke_color));
				strokeWeight(config.second_hidden_layer.neuron_stroke_size);
				fill(0);
				circle(this.L2_n[i][0],this.L2_n[i][1],10)
			}else{
				rectMode(CENTER,CENTER);
				let colo = map(this.A3_data[i][0],0,18,0,1);
				stroke(color(config.second_hidden_layer.neuron_stroke_color));
				strokeWeight(config.second_hidden_layer.neuron_stroke_size);
				fill(
				    lerpColor(
				        color(config.second_hidden_layer.min_neuron_color),
				        color(config.second_hidden_layer.max_neuron_color),
				        colo
				    )
				);
				rect(this.L2_n[i][0],this.L2_n[i][1],40,30,0,20,0,20);

				push();
				noStroke();
				textSize(10);
				textAlign(CENTER, CENTER);
				fill(color(config.second_hidden_layer.neuron_value_color));
				text(this.A3_data[i][0].toFixed(3),this.L2_n[i][0],this.L2_n[i][1]);
				pop();
			}
		}
		pop();

		push();
		for(let i=0;i<this.L3_n.length;i++){
		  rectMode(CENTER,CENTER);
		  let colo = map(this.A4_data[i],0,1,0,1);
		  stroke(color(config.output_layer.neuron_stroke_color));
		  strokeWeight(config.output_layer.neuron_stroke_size);
		  fill(
			    lerpColor(
			        color(config.output_layer.min_neuron_color),
			        color(config.output_layer.max_neuron_color),
			        colo
			    )
			);
		  rect(this.L3_n[i][0],this.L3_n[i][1],60,30,0,20,20,20);

		  push();
		  noStroke();
		  textSize(10);
		  textAlign(CENTER, CENTER);
		  fill(color(config.output_layer.neuron_value_color));
		  text(this.A4_data[i].toFixed(3),this.L3_n[i][0],this.L3_n[i][1]);
		  pop();
		}
		pop();

		pop();


		push()
		rectMode(CENTER,CENTER);

		shadow(config.shadow.blur, config.shadow.color, config.shadow.x_offset, config.shadow.y_offset, show_shadow);

  		fill(config.prediction_bar.color);
  		stroke(config.prediction_bar.stroke_color);
  		strokeWeight(config.prediction_bar.stroke_size);
  		rect(1420,445,100,100,20,0,20,20);
  		if(!empty){
		    fill(config.prediction_bar.text_color);
		    textSize(100);
  			noStroke();
		    textAlign(CENTER, CENTER);
		    text(this.predict(),1420,430);
		}
	    pop();

	    if(show_labels){

	    	fill(config.labels.text_color);

			push();
		    textSize(15);
			textAlign(CENTER, CENTER);
			text("Fully Connected Layer",(2*850+260)/2,130);
		    pop();

		    push();
		    textSize(15);
			textAlign(CENTER, CENTER);
			text("Convolutional Layer",(2*450+200)/2,130);
		    pop();

		    push();
		    textSize(15);
			textAlign(CENTER, CENTER);
			text("Pooling Layer",(2*720+60)/2,160);
		    pop();

		    push();
		    textSize(15);
			textAlign(CENTER, CENTER);
			text("40 Neurons",(2*this.L1_n[0][0])/2,820);
		    pop();

		    push();
		    textSize(15);
			textAlign(CENTER, CENTER);
			text("40 Neurons",(2*this.L2_n[0][0])/2,820);
		    pop();

		    push();
		    textSize(15);
			textAlign(CENTER, CENTER);
			text("Before\nReLU",(2*460+75)/2,820);
		    pop();

		    push();
		    textSize(15);
			textAlign(CENTER, CENTER);
			text("After\nReLU",(2*560+75)/2,820);
		    pop();

		    push();
		    textSize(20);
			textAlign(CENTER, CENTER);
			text("Prediction",1420,540);
		    pop();

		    push();
			textSize(18); textAlign(CENTER, CENTER); textLeading(30);
			text("CNN on MNIST", 270, 180);
			textLeading(30);
			pop();
		}

        
    }

    // Slice channel f from A, normalize it, and draw it on the given board
	showMap(board, A, f, signed = false) {
	    board.setMatrix(this.featureMap(A, f, signed));
	    board.draw();
	}

    // ---------- feature map display ----------

    // Pick one channel from [H][W][F] and scale it to 0..1 for the board
    featureMap(A, f, signed = false) {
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

    // ---------- layers ----------

    // VALID convolution, stride 1. x: [H][W], K: [kh][kw][1][F], b: [F]
    conv2d(x, K, b) {
        const k = K.toArray();
        const bias = math.flatten(b).toArray();
        const kh = k.length, kw = k[0].length, F = bias.length;
        const H = x.length - kh + 1;
        const W = x[0].length - kw + 1;

        const out = [];
        for (let i = 0; i < H; i++) {
            const row = [];
            for (let j = 0; j < W; j++) {
                const pix = new Array(F);
                for (let f = 0; f < F; f++) {
                    let s = bias[f];
                    for (let di = 0; di < kh; di++)
                        for (let dj = 0; dj < kw; dj++)
                            s += x[i + di][j + dj] * k[di][dj][0][f];
                    pix[f] = s;
                }
                row.push(pix);
            }
            out.push(row);
        }
        return out;
    }

    maxPool(a, size = 2) {
        const H = Math.floor(a.length / size);
        const W = Math.floor(a[0].length / size);
        const F = a[0][0].length;

        const out = [];
        for (let i = 0; i < H; i++) {
            const row = [];
            for (let j = 0; j < W; j++) {
                const pix = new Array(F);
                for (let f = 0; f < F; f++) {
                    let m = -Infinity;
                    for (let di = 0; di < size; di++)
                        for (let dj = 0; dj < size; dj++)
                            m = Math.max(m, a[i * size + di][j * size + dj][f]);
                    pix[f] = m;
                }
                row.push(pix);
            }
            out.push(row);
        }
        return out; 
    }

    // [H][W][C] -> column vector (H*W*C, 1) in NHWC order
    flatten(a) {
        const flat = [];
        for (const row of a)
            for (const pix of row)
                for (const v of pix) flat.push(v);
        return math.reshape(math.matrix(flat), [flat.length, 1]);
    }

    softmax(z) {
        const maxZ = math.max(z);
        const expZ = math.map(math.subtract(z, maxZ), v => Math.exp(v));
        return math.divide(expZ, math.sum(expZ));
    }

    predict() {
        const p = this.A4.toArray();
        const digit = p.indexOf(Math.max(...p));
        return digit;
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