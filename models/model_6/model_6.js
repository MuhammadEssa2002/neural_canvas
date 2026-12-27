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

		this.board = new DrawingBoard({ x: board_config.single_board.board_1.x,
										y: board_config.single_board.board_1.y,
										size: board_config.single_board.board_1.size,
										brush: board_config.single_board.board_1.brush});

		this.dot_pos = 6;
		this.dot_num = 3;

		let y1 = 200, y2 = 200, y3 = 180;
		for (let i = 0; i < 15; i++) {this.L1_n.push([900,  y1]);y1 += 40;}

		for (let i = 0; i < 15; i++) {this.L2_n.push([1050,  y2]);y2 += 40;}

		for (let i = 0; i < 10; i++) { this.L3_n.push([1200, y3]); y3 += 65;}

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

    draw(show_shadow, show_lines, show_labels) {
        const x = math.reshape(math.flatten(this.board.getInputVector()), [28, 28]).toArray
            ? math.reshape(math.flatten(this.board.getInputVector()), [28, 28]).toArray()
            : math.reshape(math.flatten(this.board.getInputVector()), [28, 28]);

        /*
		utils/math_functions.js

		dense(weight_matrix, input_matrix, bias_matix); ---> W*X + b
		relu(input_matrix);
		conv_2d(image_matrix, kernals_matrix, bias_matrix); image:[H][W][Ch];  kernal:[kh][kw][Ch_in][Filters];  bias: [Filters]
		max_pool(feature_maps, size=2); feature_maps:[H][W][Ch];  size=2:window size 2x2
		flatten(image_matrix); [H][W][Ch] -> column vector (H*W*C, 1) in NHWC order
		softmax(input_matrix);
		argmax(input_vector);
		*/

        // 1st Conv Layer
        this.Z1 = conv_2d(x, this.K1, this.b1);
        this.C1 = relu(this.Z1);
        // Max Pooling
        this.A1 = max_pool(this.C1);

        // Fully connected Layers
        const a1 = flatten(this.A1);

        // 1st Dense Layer
        this.Z2 = dense(this.L2,a1,this.b2);
        this.A2 = relu(this.Z2);
        this.A2_data = this.A2.toArray();

        // 2nd Dense Layer
        this.Z3 = dense(this.L3, this.A2,this.b3);
        this.A3 = relu(this.Z3);
        this.A3_data = this.A3.toArray();

        // Output Layer
        this.Z4 = dense(this.L4, this.A3,this.b4);
        this.A4 = softmax(this.Z4);
        this.A4_data = this.A4.toArray();


        this.highestIndex = argmax(this.A4_data);
        ///////////////////////////////////////////////////////////////////////////////////////////////
        const rawX = this.board.getRawArray() ? math.reshape(this.board.getRawArray(), [28, 28]) : x;
		const empty = rawX.every(row => row.every(v => v === 0));
		if (empty) {
		    for (let i = 0; i < 8; i++) {
		        for (const board of [this.featureBoards[i], this.reluBoards[i], this.poolBoards[i]]) {
		            board.clear();
		            board.draw();
		        }
		    }
		} else {
		    const rawZ1 = conv_2d(rawX, this.K1, this.b1);
		    const rawC1 = relu(rawZ1);
		    const rawA1 = max_pool(rawC1);

		    for (let i = 0; i < 8; i++) {
		    	/*
		    	drawingboard/drawingboard.js

		    	show_map(board, feature_maps, feature_map_index, signed); feature_map_index:Index of the feature map to display;  signed:Whether to use signed-value normalization
		    	*/
		        show_map(this.featureBoards[i], rawZ1, i, true);
		        show_map(this.reluBoards[i], rawC1, i);
		        show_map(this.poolBoards[i], rawA1, i);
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
			/*
			utils/drawings.js/weights_connections
			*/
			weights_connections(this.L1_n, // pos_array_1
								this.L2_n, // pos_array_2
								this.A3_data, // weights_array
								config.first_connection.active_connection_color, // active_color
								config.first_connection.deactive_connection_color, // inactive_color
								config.first_connection.connection_stroke_size, // storke_size
								0, // min_weight_value
								0.8 // max_weight_value
								);

			weights_connections(this.L2_n, // pos_array_1
								this.L3_n, // pos_array_2
								this.A4_data, // weights_array
								config.second_connection.active_connection_color, // active_color
								config.second_connection.deactive_connection_color, // inactive_color
								config.second_connection.connection_stroke_size, // storke_size
								0, // min_weight_value
								0.8 // max_weight_value
								);
		}

		// neurons_color_values
		push();

		shadow(config.shadow.blur, config.shadow.color, config.shadow.x_offset, config.shadow.y_offset, show_shadow);
		/*
		utils/drawings.js/neurons
		*/
		neurons(this.L1_n, // pos_array
				this.A2_data, // neurons_array
				config.first_hidden_layer.neuron_stroke_color, // stroke_color
				config.first_hidden_layer.neuron_stroke_size, // stroke_size
				config.first_hidden_layer.min_neuron_color, // min_neuron_color
				config.first_hidden_layer.max_neuron_color, // max_neuron_color
				0, // min_neuron_value
				12, // max_neuron_value
				config.first_hidden_layer.neuron_value_color, // text_color
				this.dot_pos, // dot_pos
				this.dot_num, // dot_num
				[40,30,20,0,20,0], // rect_values
				10, // text_size
				true // with_dots
				);

		neurons(this.L2_n, // pos_array
				this.A3_data, // neurons_array
				config.second_hidden_layer.neuron_stroke_color, // stroke_color
				config.second_hidden_layer.neuron_stroke_size, // stroke_size
				config.second_hidden_layer.min_neuron_color, // min_neuron_color
				config.second_hidden_layer.max_neuron_color, // max_neuron_color
				0, // min_neuron_value
				18, // max_neuron_value
				config.second_hidden_layer.neuron_value_color, // text_color
				this.dot_pos, // dot_pos
				this.dot_num, // dot_num
				[40,30,0,20,0,20], // rect_values
				10, //text_size,
				true // with_dots
				);

		neurons(this.L3_n, // pos_array
				this.A4_data, // neurons_array
				config.output_layer.neuron_stroke_color, // stroke_color
				config.output_layer.neuron_stroke_size, // stroke_size
				config.output_layer.min_neuron_color, // min_neuron_color
				config.output_layer.max_neuron_color, // max_neuron_color
				0, // min_neuron_value
				1, // max_neuron_value
				config.output_layer.neuron_value_color, // text_color
				this.dot_pos, // dot_pos
				this.dot_num, // dot_num
				[60,30,0,20,5,20], // rect_values
				10, //text_size,
				false // with_dots
				);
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
		    text(this.highestIndex,1420,430);
		}
	    pop();

	    if(show_labels){

	    	fill(config.labels.text_color);

	    	/*
			utils/drawings.js/label_text
			label_text(text, text_size, [pos_x , pos_y]);
			*/
			label_text("Fully Connected Layer",15,[(2*850+260)/2,130]);
			label_text("Convolutional Layer",15,[(2*450+200)/2,130]);
			label_text("Pooling Layer",15,[(2*720+60)/2,160]);
			label_text("40 Neurons",15,[(2*this.L1_n[0][0])/2,820]);
			label_text("40 Neurons",15,[(2*this.L2_n[0][0])/2,820]);
			label_text("Before\nReLU",15,[(2*460+75)/2,820]);
			label_text("After\nReLU",15,[(2*560+75)/2,820]);
			label_text("Prediction",20,[1420,540]);
			label_text("CNN on MNIST",18,[270, 180]);
		}

		this.board.draw();
        
    }

}
