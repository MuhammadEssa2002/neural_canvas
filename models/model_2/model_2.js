class Model_2{
	constructor(para){
		this.Z1;
		this.A1;
		this.Z2;
		this.A2;
		this.Z3;

		this.L1 = math.matrix(para.L1);
		this.b1 = math.matrix(para.b1);

		this.L2 = math.matrix(para.L2);
		this.b2 = math.matrix(para.b2);

		this.L3 = math.matrix(para.L3);
		this.b3 = math.matrix(para.b3);

		this.L1_n = [];
		this.L2_n = [];
		this.L3_n = [];

		this.board = new DrawingBoard({ x: board_config.single_board.board_1.x,
										y: board_config.single_board.board_1.y,
										size: board_config.single_board.board_1.size,
										brush: board_config.single_board.board_1.brush});

		this.dot_pos = 6;
		this.dot_num = 3;

	  let y1 = 200, y2 = 200, y3 = 180;
	  for (let i = 0; i < 15; i++) {this.L1_n.push([610,  y1]);y1 += 40;}

	  for (let i = 0; i < 15; i++) {this.L2_n.push([980,  y2]);y2 += 40;}

	  for (let i = 0; i < 10; i++) { this.L3_n.push([1200, y3]); y3 += 65;}

	}

	draw(show_shadow,show_lines,show_labels){

		let arr = math.flatten(this.board.getInputVector()).toArray();

		let boardMatrix_not_empty = !( arr.every(x => x === 0));

		/*
		utils/math_functions.js

		dense(weight_matrix, input_matrix, bias_matix); ---> W*X + b
		relu(input_matrix);
		softmax(input_matrix);
		argmax(input_vector);
		*/

		// 1st Hidden Layer
		this.Z1 = dense(this.L1,this.board.getInputVector(),this.b1);
		this.A1 = relu(this.Z1);
		this.A1_data = this.A1.toArray();

		// 2nd Hidden Layer
		this.Z2 = dense(this.L2,this.A1,this.b2);
		this.A2 = relu(this.Z2);
		this.Z2_data = this.Z2.toArray();
		this.A2_data = this.A2.toArray();

		// Output
		this.Z3 = dense(this.L3,this.A2,this.b3);
		this.A3 = softmax(this.Z3);
		this.Z3_data = this.Z3.toArray();
		this.A3_data = this.A3.toArray();

		this.highestIndex = argmax(this.Z3_data);


		push();
		if(show_labels){
			noFill();
			stroke(config.labels.shape_color);
			strokeWeight(config.labels.stroke_size);
			rect(500,100,600,750,20,0,20,0);
		}
		pop();
		
		push();

		shadow(config.shadow.blur, config.shadow.color, config.shadow.x_offset, config.shadow.y_offset, show_shadow);

		stroke(config.hidden_layer.stroke_color);
  		strokeWeight(config.hidden_layer.stroke_size);

		push();
		fill(config.first_hidden_layer.layer_color);
		rect(560,150,100,640,20,20,20,20);
		pop();

		push();
		fill(config.second_hidden_layer.layer_color);
		rect(930,150,100,640,20,20,20,20);
		pop();

		pop();

		// Connections
		if(boardMatrix_not_empty && show_lines){
			/*
			utils/drawings.js/weights_connections
			*/
			weights_connections(this.L1_n, // pos_array_1
								this.L2_n, // pos_array_2
								this.A2_data, // weights_array
								config.first_connection.active_connection_color, // active_color
								config.first_connection.deactive_connection_color, // inactive_color
								config.first_connection.connection_stroke_size, // storke_size
								0, // min_weight_value
								0.8 // max_weight_value
								);

			weights_connections(this.L2_n, // pos_array_1
								this.L3_n, // pos_array_2
								this.A3_data, // weights_array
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
				this.A1_data, // neurons_array
				config.first_hidden_layer.neuron_stroke_color, // stroke_color
				config.first_hidden_layer.neuron_stroke_size, // stroke_size
				config.first_hidden_layer.min_neuron_color, // min_neuron_color
				config.first_hidden_layer.max_neuron_color, // max_neuron_color
				0, // min_neuron_value
				3, // max_neuron_value
				config.first_hidden_layer.neuron_value_color, // text_color
				this.dot_pos, // dot_pos
				this.dot_num, // dot_num
				[40,30,20,0,20,0], // rect_values
				10, // text_size
				true // with_dots
				);

		neurons(this.L2_n, // pos_array
				this.A2_data, // neurons_array
				config.second_hidden_layer.neuron_stroke_color, // stroke_color
				config.second_hidden_layer.neuron_stroke_size, // stroke_size
				config.second_hidden_layer.min_neuron_color, // min_neuron_color
				config.second_hidden_layer.max_neuron_color, // max_neuron_color
				0, // min_neuron_value
				5, // max_neuron_value
				config.second_hidden_layer.neuron_value_color, // text_color
				this.dot_pos, // dot_pos
				this.dot_num, // dot_num
				[40,30,0,20,0,20], // rect_values
				10, //text_size,
				true // with_dots
				);
		
		neurons(this.L3_n, // pos_array
				this.A3_data, // neurons_array
				config.output_layer.neuron_stroke_color, // stroke_color
				config.output_layer.neuron_stroke_size, // stroke_size
				config.output_layer.min_neuron_color, // min_neuron_color
				config.output_layer.max_neuron_color, // max_neuron_color
				0, // min_neuron_value
				1, // max_neuron_value
				config.output_layer.neuron_value_color, // text_color
				this.dot_pos, // dot_pos
				this.dot_num, // dot_num
				[60,30,5,20,0,20], // rect_values
				15, //text_size,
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
  		if(boardMatrix_not_empty){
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
			label_text("Hidden Layers",20,[(2*500+600)/2,120]);
			label_text("1st Hidden Layer \n 40 Neurons",15,[(2*560+100)/2,820]);
			label_text("2nd Hidden Layer \n 40 Neurons",15,[(2*930+100)/2,820]);
			label_text("Output Layer",20,[1200,800]);
			label_text("Prediction",20,[1420,540]);
			label_text("Basic ANN on MNIST",18,[270, 180]);
	    }

	    this.board.draw();

	}

}