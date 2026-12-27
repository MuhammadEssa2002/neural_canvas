class Model_7 {
    constructor(para) {
        this.Z1 = null;
        this.C1 = null;
        this.A1 = null;
        this.Z2 = null;
        this.A2 = null;
        this.Z3 = null;
        this.A3 = null;
        this.Z4 = null;

        this.labels = ["apple","eye","cell phone","hat","face","moon","sun","cup","ice cream","pencil","ear","book","lollipop","leaf","t-shirt","car","palm tree","tree","line","mountain"];

        this.K1 = math.matrix(para.K1);
        this.c1 = math.matrix(para.b1);

        this.K2 = math.matrix(para.K2)
        this.c2 = math.matrix(para.b2)

        this.L2 = math.matrix(para.L3);
        this.b2 = math.matrix(para.b3);

        this.L3 = math.matrix(para.L4);
        this.b3 = math.matrix(para.b4);

        this.L4 = math.matrix(para.L5);
        this.b4 = math.matrix(para.b5);

        this.L1_n = [];
		this.L2_n = [];
		this.L3_n = [];

		this.board = new DrawingBoard({ x: board_config.single_board.board_1.x,
										y: board_config.single_board.board_1.y,
										size: board_config.single_board.board_1.size,
										brush: board_config.single_board.board_1.brush});

		this.dot_pos = 6;
		this.dot_num = 3;

		let y1 = 200, y2 = 200, y3 = 170;
		for (let i = 0; i < 15; i++) {this.L1_n.push([900,  y1]);y1 += 40;}

		for (let i = 0; i < 15; i++) {this.L2_n.push([1050,  y2]);y2 += 40;}

		for (let i = 0; i < 20; i++) { this.L3_n.push([1200, y3]); y3 += 33;}

        // Which of the 8 filters to display
        this.filter = 0;
        this.featureBoards = [];

        this.featureBoards = [];  // conv output, before ReLU   (26x26)
		this.featureBoards2 = [];    // after ReLU                 (26x26)
		this.poolBoards = [];     // after max pooling          (13x13)

		let Y = 160;
		for (let i = 0; i < 16; i++) {
		    this.featureBoards.push(new MatrixBoard({
		        x: 500, y: Y, rows: 26, cols: 26, cellSize: 1.5,
		        gridLineColor: null, enabled: false
		    }));
		    Y += 40;
		}

		Y = 160;
		for (let i = 0; i < 16; i++) {
			let X = 670
			for(let j=0;j<2;j++){
				this.featureBoards2.push(new MatrixBoard({
			        x: X, y: Y, rows: 11, cols: 11, cellSize: 3.2,
			        gridLineColor: null, enabled: false
			    }));
				X += 60;
			}
		    Y += 40;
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
        this.conv1 = conv_2d(x, this.K1, this.c1);
        this.convrelu1 = relu(this.conv1);
        // Max Pooling
        this.pool1 = max_pool(this.convrelu1);

        // 2nd Conv Layer
        this.conv2 = conv_2d(this.pool1, this.K2, this.c2);
        this.convrelu2 = relu(this.conv2);
        //Max Pooling
        this.A1 = max_pool(this.convrelu2);

        // Fully connected Layers
        const a1 = flatten(this.A1);

        // 1st Dense Layer
        this.Z2 = dense(this.L2, a1,this.b2);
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
		    for (let i = 0; i < 16; i++) {
		        for (const board of [this.featureBoards[i]]) {
		            board.clear();
		            board.draw();
		        }
		    }
		    for (let i = 0; i < 32; i++) {
		        for (const board of [this.featureBoards2[i]]) {
		            board.clear();
		            board.draw();
		        }
		    }
		} else {
		    const rawconv1 = conv_2d(rawX, this.K1, this.c1);
		    const rawconvrelu1 = relu(rawconv1);
		    const rawpool1 = max_pool(rawconvrelu1);

		    const rawconv2 = conv_2d(rawpool1, this.K2, this.c2);
		    const rawconvrelu2 = relu(rawconv2);
		    const rawpool2 = max_pool(rawconvrelu2);

		    for (let i = 0; i < 16; i++) {
		    	/*
		    	drawingboard/drawingboard.js

		    	show_map(board, feature_maps, feature_map_index, signed); feature_map_index:Index of the feature map to display;  signed:Whether to use signed-value normalization
		    	*/
		        show_map(this.featureBoards[i], rawconvrelu1, i);
		    }

		    for (let i = 0; i < 32; i++) {
		    	/*
		    	drawingboard/drawingboard.js

		    	show_map(board, feature_maps, feature_map_index, signed); feature_map_index:Index of the feature map to display;  signed:Whether to use signed-value normalization
		    	*/
		        show_map(this.featureBoards2[i],rawconvrelu2, i);
		    }
		}
		////////////////////////////////////////////////////////////////////////////////////////////////////

		push();
		if(show_labels){
			noFill();
			stroke(config.labels.shape_color);
			strokeWeight(config.labels.stroke_size);
			rect(850,145,260,700,20,0,20,0);
			rect(450,145,150,700,0,20,0,20);
			rect(650,145,150,700,0,20,0,20);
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
				0.8, // max_neuron_value
				config.output_layer.neuron_value_color, // text_color
				this.dot_pos, // dot_pos
				this.dot_num, // dot_num
				[60,22,0,20,5,20], // rect_values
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
  		rect(1370,440,230,60,20,0,20,20);
  		if(!empty){
		    fill(config.prediction_bar.text_color);
		    textSize(50);
  			noStroke();
		    textAlign(CENTER, CENTER);
		    text(this.labels[this.highestIndex],1370,430);
		}
	    pop();

	    if(show_labels){

	    	fill(config.labels.text_color);

	    	/*
			utils/drawings.js/label_text
			label_text(text, text_size, [pos_x , pos_y]);
			*/
			label_text("Fully Connected Layer",15,[(2*850+260)/2,130]);
			label_text("1st Convolutional Layer",15,[(2*450+150)/2,130]);
			label_text("16 Filters",15,[(2*450+150)/2,830]);
			label_text("2nd Convolutional Layer",15,[(2*650+150)/2,130]);
			label_text("32 Filters",15,[(2*650+150)/2,830]);
			label_text("60 Neurons",15,[(2*this.L1_n[0][0])/2,820]);
			label_text("40 Neurons",15,[(2*this.L2_n[0][0])/2,820]);
			label_text("Prediction",20,[(2*1370)/2,500]);
			label_text("Quick Draw!\n20 classes classification\nSee Classes name in Model Information",18,[270, 180]);
		}

		this.board.draw();   
    }
}
