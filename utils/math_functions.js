function dense(w,x,b){
	return math.add(math.multiply(w, x),b);
}

function relu(input){
	return math.map(input, x => Math.max(0, x));
}

function argmax(input){
	predictions = input.map(row => row[0]);
	highest_index = predictions.indexOf(Math.max(...predictions));
	return highest_index;
}

function softmax(input) {
    const max_input = math.max(input);
    const exp_input = math.map(math.subtract(input, max_input),exp);
    const sum_exp = math.sum(exp_input);
    return math.divide(exp_input, sum_exp);
}

function euclidean_distance(input_vector_1, input_vector_2){
	const diff = math.subtract(input_vector_1, input_vector_2);
	return math.norm(math.flatten(diff));
}

// x: [H][W] (1 channel) or [H][W][Cin];  K: [kh][kw][Cin][F];  b: [F]
function conv_2d(x, K, b) {
    const k = K.toArray();
    const bias = math.flatten(b).toArray();
    const kh = k.length, kw = k[0].length, Cin = k[0][0].length, F = bias.length;
    const multi = Array.isArray(x[0][0]);      // true when x is [H][W][C]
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
                        for (let c = 0; c < Cin; c++) {
                            const v = multi ? x[i + di][j + dj][c] : x[i + di][j + dj];
                            s += v * k[di][dj][c][f];
                        }
                pix[f] = s;
            }
            row.push(pix);
        }
        out.push(row);
    }
    return out;
}

function max_pool(a, size = 2) {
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
function flatten(a) {
    const flat = [];
    for (const row of a)
        for (const pix of row)
            for (const v of pix) flat.push(v);
    return math.reshape(math.matrix(flat), [flat.length, 1]);
}