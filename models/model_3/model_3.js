class Model_3{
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

		this.dot_pos = 6;
		this.dot_num = 3;

	  let y1 = 200, y2 = 200, y3 = 200,y4 = 270;
	  for (let i = 0; i < 15; i++) { this.L1_n.push([575,  y1]); y1 += 40; }
	  for (let i = 0; i < 15; i++) { this.L2_n.push([835,  y2]); y2 += 40; }
	  for (let i = 0; i < 15; i++) { this.L3_n.push([1090, y3]); y3 += 40; }
	  for (let i = 0; i < 10; i++) { this.L4_n.push([1290, y4]); y4 += 40; }

	}

	draw(X1,cell_pos,show_shadow,show_lines,show_labels){

		let arr = math.flatten(X1).toArray();

		let boardMatrix_not_empty = !( arr.every(x => x === 0));

		this.Z1 = math.add(
		  math.multiply(this.L1, X1),
		  this.b1
		  );
		this.A1 = math.map(this.Z1, x => Math.max(0, x));
		this.A1_data = this.A1.toArray();


		this.Z2 = math.add(
		  math.multiply(this.L2, this.A1),
		  this.b2
		  );
		this.Z2_data = this.Z2.toArray();
		this.A2 = math.map(this.Z2, x => Math.max(0, x));
		this.A2_data = this.A2.toArray();

		this.Z3 = math.add(
		  math.multiply(this.L3, this.A2),
		  this.b3
		  );

		this.Z3_data = this.Z3.toArray();

		this.A3 = math.map(this.Z3, x => Math.max(0, x));
		this.A3_data = this.A3.toArray();

		this.Z4 = math.add(
		  math.multiply(this.L4, this.A3),
		  this.b4
		  );

		this.Z4_data = this.Z4.toArray();

		this.A4 = this.softmax(this.Z4);
		this.A4_data = this.A4.toArray();

		this.predictions = this.Z4_data.map(row => row[0]);

		this.highestIndex = this.predictions.indexOf(Math.max(...this.predictions));


		push();
		if(show_labels){
			noFill();
			stroke(config.labels.shape_color);
			strokeWeight(config.labels.stroke_size);
			rect(480,100,690,750,20,0,20,0);
		}
		pop();
		
		push();

		shadow(config.shadow.blur, config.shadow.color, config.shadow.x_offset, config.shadow.y_offset, show_shadow);

		stroke(config.hidden_layer.stroke_color);
  		strokeWeight(config.hidden_layer.stroke_size);

		push();
		fill(config.first_hidden_layer.layer_color);
		rect(540,150,70,640,20,20,20,20);
		pop();

		push();
		fill(config.second_hidden_layer.layer_color);
		rect(800,150,70,640,20,20,20,20);
		pop();

		push();
		fill(config.third_hidden_layer.layer_color);
		rect(1055,150,70,640,20,20,20,20);
		pop();

		pop();


		// Connections
		if(boardMatrix_not_empty && show_lines){
			push();
			for(let i=0;i<this.L1_n.length;i++){
			  for(let j=0;j<this.L2_n.length;j++){
			    let c2 = map(this.A2_data[i][0],0,0.8,0,1);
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
			  for(let j=0;j<this.L3_n.length;j ++){
			    let c3 = map(this.A3_data[j][0],0,0.8,0,1);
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

			push();
			for(let i=0;i<this.L3_n.length;i++){
			  for(let j=0;j<this.L4_n.length;j ++){
			    let c3 = map(this.A4_data[j][0],0,0.8,0,1);
			    stroke(
				    lerpColor(
				        color(config.third_connection.deactive_connection_color),
				        color(config.third_connection.active_connection_color),
				        c3
				    )
				);
				strokeWeight(config.third_connection.connection_stroke_size);
			    line(this.L4_n[j][0],this.L4_n[j][1],this.L3_n[i][0],this.L3_n[i][1]);
			  }
			}
			pop();
		}

		// neurons_color_values
		push();
		shadow(config.shadow.blur, config.shadow.color, config.shadow.x_offset, config.shadow.y_offset, show_shadow);

		// 1st
		push();
		for(let i=0;i<this.L1_n.length;i++){
			if((i>=this.dot_pos) && i<=(this.dot_pos+this.dot_num-1)){
				stroke(color(config.first_hidden_layer.neuron_stroke_color));
				strokeWeight(config.first_hidden_layer.neuron_stroke_size);
				fill(0);
				circle(this.L1_n[i][0],this.L1_n[i][1],10)
			}else{
				rectMode(CENTER,CENTER);
				let c1 = map(this.A1_data[i],0,3,0,1);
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
				text(this.A1_data[i][0].toFixed(3),this.L1_n[i][0],this.L1_n[i][1]);
				pop();
			}
		}
		pop();

		// 2nd
		push();
		for(let i=0;i<this.L2_n.length;i++){
			if((i>=this.dot_pos) && i<=(this.dot_pos+this.dot_num-1)){
				stroke(color(config.second_hidden_layer.neuron_stroke_color));
				strokeWeight(config.second_hidden_layer.neuron_stroke_size);
				fill(0);
				circle(this.L2_n[i][0],this.L2_n[i][1],10)
			}else{
				rectMode(CENTER,CENTER);
				let colo = map(this.A2_data[i][0],0,8,0,1);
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
				text(this.A2_data[i][0].toFixed(3),this.L2_n[i][0],this.L2_n[i][1]);
				pop();
			}
		}
		pop();

		// 3rd
		push();
		for(let i=0;i<this.L3_n.length;i++){
			if((i>=this.dot_pos) && i<=(this.dot_pos+this.dot_num-1)){
				stroke(color(config.third_hidden_layer.neuron_stroke_color));
				strokeWeight(config.third_hidden_layer.neuron_stroke_size);
				fill(0);
				circle(this.L3_n[i][0],this.L3_n[i][1],10)
			}else{
				rectMode(CENTER,CENTER);
				let colo = map(this.A3_data[i][0],0,12,0,1);
				stroke(color(config.third_hidden_layer.neuron_stroke_color));
				strokeWeight(config.third_hidden_layer.neuron_stroke_size);
				fill(
				    lerpColor(
				        color(config.third_hidden_layer.min_neuron_color),
				        color(config.third_hidden_layer.max_neuron_color),
				        colo
				    )
				);
				rect(this.L3_n[i][0],this.L3_n[i][1],40,30,0,20,20,20);

				push();
				noStroke();
				textSize(10);
				textAlign(CENTER, CENTER);
				fill(color(config.third_hidden_layer.neuron_value_color));
				text(this.A3_data[i][0].toFixed(3),this.L3_n[i][0],this.L3_n[i][1]);
				pop();
			}
		}
		pop();

		// output
		push();
		for(let i=0;i<this.L4_n.length;i++){
		  rectMode(CENTER,CENTER);
		  let colo = map(this.A4_data[i][0],0,1,0,1);
		  stroke(color(config.output_layer.neuron_stroke_color));
		  strokeWeight(config.output_layer.neuron_stroke_size);
		  fill(
			    lerpColor(
			        color(config.output_layer.min_neuron_color),
			        color(config.output_layer.max_neuron_color),
			        colo
			    )
			);
		  rect(this.L4_n[i][0],this.L4_n[i][1],40,30,5,20,0,20);

		  push();
		  noStroke();
		  textSize(10);
		  textAlign(CENTER, CENTER);
		  fill(color(config.output_layer.neuron_value_color));
		  text(this.A4_data[i][0].toFixed(3),this.L4_n[i][0],this.L4_n[i][1]);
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
  		if(boardMatrix_not_empty){
		    fill(config.prediction_bar.text_color);
		    textSize(100);
  			noStroke();
		    textAlign(CENTER, CENTER);
		    textFont(arabic_font);
		    text(this.toArabicDigit(this.highestIndex),1420,420);
		}
	    pop();

	    if(show_labels){

		    fill(config.labels.text_color);

	    	push();
		    textSize(20);
			textAlign(CENTER, CENTER);
			text("Hidden Layers",(2*480+690)/2,120);
		    pop();

		    push();
		    textSize(15);
			textAlign(CENTER, CENTER);
			text("1st Hidden Layer \n 20 Neurons",(2*540+70)/2,820);
		    pop();

		    push();
		    textSize(15);
			textAlign(CENTER, CENTER);
			text("2nd Hidden Layer \n 20 Neurons",(2*800+70)/2,820);
		    pop();

		    push();
		    textSize(15);
			textAlign(CENTER, CENTER);
			text("3rd Hidden Layer \n 15 Neurons",(2*1055+70)/2,820);
		    pop();

		    push();
		    textSize(15);
			textAlign(CENTER, CENTER);
			text("Output Layer",1290,670);
		    pop();

		    push();
		    textSize(20);
			textAlign(CENTER, CENTER);
			text("Prediction",1420,540);
		    pop();

		    push();
			textSize(18); textAlign(CENTER, CENTER); textLeading(30);
			text("Basic ANN on Arabic Digits", 270, 180);
			textLeading(30);
			pop();
	    }

	}

	softmax(z) {
	    const maxZ = math.max(z);
	    const expZ = math.map(math.subtract(z, maxZ),exp);
	    const sumExp = math.sum(expZ);

	    return math.divide(expZ, sumExp);
	}

	toArabicDigit(number) {
    return "٠١٢٣٤٥٦٧٨٩"[number];
	}


}