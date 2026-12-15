class Model_5{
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

		this.L4 = math.matrix(para.L4);
		this.b4 = math.matrix(para.b4);

		this.L1_n = [];
		this.L2_n = [];
		this.L3_n = [];
		this.L4_n = [];
		this.L5_n = [];
		this.dis;

		this.col1 = color(config.distance_meter.color_1);
		this.col2 = color(config.distance_meter.color_2);
		this.col3 = color(config.distance_meter.color_3);
		this.output = []
		
		this.dot_pos = 6;
		this.dot_num = 3;

		this.output_dot_pos = 3;
		this.output_dot_num = 3;

		let y1 = 200, y2 = 200, y3 = 200,y4 = 125,y5 = 530;
		for (let i = 0; i < 15; i++) { this.L1_n.push([500,  y1]); y1 += 40; }
		for (let i = 0; i < 15; i++) { this.L2_n.push([760,  y2]); y2 += 40; }
		for (let i = 0; i < 15; i++) { this.L3_n.push([1015, y3]); y3 += 40; }
		for (let i = 0; i < 9; i++) { this.L4_n.push([1200, y4]); y4 += 30; }
		for (let i = 0; i < 9; i++) { this.L5_n.push([1200, y5]); y5 += 30; }

	}
	
	getColor(value) {
	    value = constrain(value, 0, 1);

	    if (value <= 0.25) {
	        return this.col1; // Green
	    } 
	    else if (value <= 0.65) {
	        return lerpColor(
	            this.col1,
	            this.col2,
	            (value - 0.25) / 0.40
	        );
	    } 
	    else {
	        return lerpColor(
	            this.col2,
	            this.col3,
	            (value - 0.65) / 0.35
	        );
	    }
	}

	draw(X1,X2,cell_pos_1,cell_pos_2,show_shadow,show_lines,show_labels){

		let arr1 = math.flatten(X1).toArray();
		let arr2 = math.flatten(X2).toArray();

		let boardMatrix_not_empty = !(( arr1.every(x => x === 0)) || ( arr2.every(x => x === 0)));
		let boardsMatrix_not_empty = !(( arr1.every(x => x === 0)) && ( arr2.every(x => x === 0)));

		let A1_arr = [];
		let A2_arr = [];
		let A3_arr = [];
		let A4_arr = [];
		let output_vec = [];

		for(let i of [X1,X2]){
			this.Z1 = math.add(
			  math.multiply(this.L1, i),
			  this.b1
			  );
			this.A1 = math.map(this.Z1, x => Math.max(0, x));
			this.A1_data = this.A1.toArray();
			A1_arr.push(this.A1_data);


			this.Z2 = math.add(
			  math.multiply(this.L2, this.A1),
			  this.b2
			  );
			this.Z2_data = this.Z2.toArray();
			this.A2 = math.map(this.Z2, x => Math.max(0, x));
			this.A2_data = this.A2.toArray();
			A2_arr.push(this.A2_data);

			this.Z3 = math.add(
			  math.multiply(this.L3, this.A2),
			  this.b3
			  );

			this.Z3_data = this.Z3.toArray();

			this.A3 = math.map(this.Z3, x => Math.max(0, x));
			this.A3_data = this.A3.toArray();
			A3_arr.push(this.A3_data);

			this.Z4 = math.add(
			  math.multiply(this.L4, this.A3),
			  this.b4
			  );
			output_vec.push(this.Z4);

			this.Z4_data = this.Z4.toArray();

			this.A4 = this.Z4;
			this.A4_data = this.A4.toArray();
			A4_arr.push(this.A4_data);
			}

		const diff = math.subtract(output_vec[0], output_vec[1]);
		this.dis = math.norm(math.flatten(diff));

		push();
		noFill();
		if(show_labels){
			stroke(config.labels.shape_color);
			strokeWeight(config.labels.stroke_size);
			rect(400,100,690,750,20,0,20,0);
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

		push();
		fill(config.third_hidden_layer.layer_color);
		rect(this.L3_n[0][0]-70/2,150,70,640,20,20,20,20);
		pop();

		push();
		fill(config.embedding_layer.layer_color);
		rect(this.L4_n[0][0]-60/2,100,60,285,20,20,20,20);
		pop();

		push();
		fill(config.embedding_layer.layer_color);
		rect(this.L4_n[0][0]-60/2,500,60,285,20,20,20,20);
		pop();

		pop();


		// Connections
		if(boardMatrix_not_empty && show_lines){
			/*
			utils/drawings.js/weights_connections
			*/
			for (let i=0;i<2;i++){
				weights_connections(this.L1_n, // pos_array_1
								this.L2_n, // pos_array_2
								A2_arr[i], // weights_array
								config.first_connection.active_connection_color, // active_color
								config.first_connection.deactive_connection_color, // inactive_color
								config.first_connection.connection_stroke_size, // storke_size
								0, // min_weight_value
								0.3 // max_weight_value
								);
			}
			
			for (let i=0;i<2;i++){
				weights_connections(this.L2_n, // pos_array_1
								this.L3_n, // pos_array_2
								A3_arr[i], // weights_array
								config.second_connection.active_connection_color, // active_color
								config.second_connection.deactive_connection_color, // inactive_color
								config.second_connection.connection_stroke_size, // storke_size
								0, // min_weight_value
								0.3 // max_weight_value
								);
			}

			weights_connections(this.L3_n, // pos_array_1
								this.L4_n, // pos_array_2
								A4_arr[0], // weights_array
								config.third_connection.active_connection_color, // active_color
								config.third_connection.deactive_connection_color, // inactive_color
								config.third_connection.connection_stroke_size, // storke_size
								-0.2, // min_weight_value
								0.15 // max_weight_value
								);

			weights_connections(this.L3_n, // pos_array_1
								this.L5_n, // pos_array_2
								A4_arr[1], // weights_array
								config.third_connection.active_connection_color, // active_color
								config.third_connection.deactive_connection_color, // inactive_color
								config.third_connection.connection_stroke_size, // storke_size
								-0.2, // min_weight_value
								0.15 // max_weight_value
								);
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
				stroke(color(config.first_hidden_layer.neuron_stroke_color));
				strokeWeight(config.first_hidden_layer.neuron_stroke_size);
				fill(config.first_hidden_layer.min_neuron_color);
				rect(this.L1_n[i][0],this.L1_n[i][1],40,40,20,0,20,0);

				push();
				noStroke();
				textSize(8);
				textAlign(CENTER, CENTER);
				fill(color(config.first_hidden_layer.neuron_value_color));
				text(A1_arr[0][i][0].toFixed(3),this.L1_n[i][0]+5,this.L1_n[i][1]-10);
				text(A1_arr[1][i][0].toFixed(3),this.L1_n[i][0]-5,this.L1_n[i][1]+10);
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
				let colo = map(A2_arr[0][i][0],0,8,0,1);
				stroke(color(config.second_hidden_layer.neuron_stroke_color));
				strokeWeight(config.second_hidden_layer.neuron_stroke_size);
				fill(config.second_hidden_layer.min_neuron_color);
				rect(this.L2_n[i][0],this.L2_n[i][1],40,40,0,20,0,20);

				push();
				noStroke();
				textSize(8);
				textAlign(CENTER, CENTER);
				fill(color(config.second_hidden_layer.neuron_value_color));
				text(A2_arr[0][i][0].toFixed(3),this.L2_n[i][0]-5,this.L2_n[i][1]-10);
				text(A2_arr[1][i][0].toFixed(3),this.L2_n[i][0]+5,this.L2_n[i][1]+10);
				pop();
			}
		}
		pop();

		push();
		for(let i=0;i<this.L3_n.length;i++){
			if((i>=this.dot_pos) && i<=(this.dot_pos+this.dot_num-1)){
				stroke(color(config.third_hidden_layer.neuron_stroke_color));
				strokeWeight(config.third_hidden_layer.neuron_stroke_size);
				fill(0);
				circle(this.L3_n[i][0],this.L3_n[i][1],10)
			}else{
				rectMode(CENTER,CENTER);
				let colo = map(A3_arr[0][i][0],0,20,0,1);
				stroke(color(config.third_hidden_layer.neuron_stroke_color));
				strokeWeight(config.third_hidden_layer.neuron_stroke_size);
				fill(config.third_hidden_layer.min_neuron_color);
				rect(this.L3_n[i][0],this.L3_n[i][1],40,40,0,20,20,20);

				push();
				noStroke();
				textSize(8);
				textAlign(CENTER, CENTER);
				fill(color(config.third_hidden_layer.neuron_value_color));
				text(A3_arr[0][i][0].toFixed(3),this.L3_n[i][0],this.L3_n[i][1]-10);
				text(A3_arr[1][i][0].toFixed(3),this.L3_n[i][0],this.L3_n[i][1]+10);
				pop();
			}
		}
		pop();

		push();
		for(let i=0;i<this.L4_n.length;i++){
			if((i>=this.output_dot_pos) && i<=(this.output_dot_pos+this.output_dot_num-1)){
				stroke(color(config.embedding_layer.neuron_stroke_color));
				strokeWeight(config.embedding_layer.neuron_stroke_size);
				fill(0);
				circle(this.L4_n[i][0],this.L4_n[i][1],10)
			}else{
				rectMode(CENTER,CENTER);
				let colo = map(A4_arr[0][i][0],-0.1,0.5,0,1);
				stroke(color(config.embedding_layer.neuron_stroke_color));
				strokeWeight(config.embedding_layer.neuron_stroke_size);
				fill(
				    lerpColor(
				        color(config.embedding_layer.min_neuron_color),
				        color(config.embedding_layer.max_neuron_color),
				        colo
				    )
				);
				rect(this.L4_n[i][0],this.L4_n[i][1],40,20,5,20,0,20);

				push();
				noStroke();
				textSize(10);
				textAlign(CENTER, CENTER);
				fill(color(config.embedding_layer.neuron_value_color));
				text(A4_arr[0][i][0].toFixed(3),this.L4_n[i][0],this.L4_n[i][1]);
				pop();
			}
		}
		pop();

		push();
		for(let i=0;i<this.L5_n.length;i++){
			if((i>=this.output_dot_pos) && i<=(this.output_dot_pos+this.output_dot_num-1)){
				stroke(color(config.embedding_layer.neuron_stroke_color));
				strokeWeight(config.embedding_layer.neuron_stroke_size);
				fill(0);
				circle(this.L5_n[i][0],this.L5_n[i][1],10)
			}else{
				rectMode(CENTER,CENTER);
				let colo = map(A4_arr[1][i][0],-0.1,0.5,0,1);
				stroke(color(config.embedding_layer.neuron_stroke_color));
				strokeWeight(config.embedding_layer.neuron_stroke_size);
				fill(
				    lerpColor(
				        color(config.embedding_layer.min_neuron_color),
				        color(config.embedding_layer.max_neuron_color),
				        colo
				    )
				);
				rect(this.L5_n[i][0],this.L5_n[i][1],40,20,5,20,0,20);

				push();
				noStroke();
				textSize(10);
				textAlign(CENTER, CENTER);
				fill(color(config.embedding_layer.neuron_value_color));
				text(A4_arr[1][i][0].toFixed(3),this.L5_n[i][0],this.L5_n[i][1]);
				pop();
			}
		}
		pop();

		pop();

		if(boardMatrix_not_empty){
			push();
			
			shadow(config.shadow.blur, config.shadow.color, config.shadow.x_offset, config.shadow.y_offset, show_shadow);

			if(show_labels){
				fill(config.distance_meter.text_color);
				textSize(12);
				noStroke();
		  		strokeWeight(1);
				text(`Euclidean distance = ${this.dis.toFixed(3)}`,1310,500);
			}
			push();
			noStroke();

			fill(this.getColor(this.dis));
			rect(1300,430,map(this.dis,0,1.5,20,170),30,20,0,20,0);
			pop();

			push();
			stroke(config.distance_meter.stroke_color);
			strokeWeight(config.distance_meter.stroke_size);
			noFill();
			rect(1300,430,170,30,20,0,20,0);
			pop();
			
			pop();
		}

		if(show_labels){

			fill(config.labels.text_color);

			push();
		    textSize(20);
			textAlign(CENTER, CENTER);
			text("Hidden Layers",(2*400+690)/2,120);
		    pop();

		    push();
		    textSize(15);
			textAlign(CENTER, CENTER);
			text("1st Hidden Layer \n 40 Neurons",(2*this.L1_n[0][0])/2,820);
		    pop();

		    push();
		    textSize(15);
			textAlign(CENTER, CENTER);
			text("2nd Hidden Layer \n 40 Neurons",(2*this.L2_n[0][0])/2,820);
		    pop();

		    push();
		    textSize(15);
			textAlign(CENTER, CENTER);
			text("3rd Hidden Layer \n 40 Neurons",(2*this.L3_n[0][0])/2,820);
		    pop();

		    push();
		    textSize(13);
			textAlign(CENTER, CENTER);
			text("Embedding of the 1st input. \n 32-Dimensional",(2*this.L4_n[0][0])/2,420);
		    pop();

		    push();
		    textSize(13);
			textAlign(CENTER, CENTER);
			text("Embedding of the 2nd input. \n 32-Dimensional",(2*this.L4_n[0][0])/2,820);
		    pop();

		    push();
			textSize(18); textAlign(CENTER, CENTER); textLeading(30);
			text("Siamese Network", 230, 850);
			textLeading(30);
			pop();
		}

	}


}