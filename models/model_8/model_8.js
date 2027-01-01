class Model_8 {
    constructor(para_1,para_2) {
        this.Z1 = null;
        this.C1 = null;
        this.A1 = null;
        this.Z2 = null;
        this.A2 = null;
        this.Z3 = null;
        this.A3 = null;
        this.Z4 = null;
        this.active_conv = false;
        this.current_active_conv = 0;
        this.current_active_conv_number = 0;
        this.operators = ["+","-","x","/","^"];

        this.K1 = [math.matrix(para_1.K1),math.matrix(para_2.K1),math.matrix(para_1.K1)];
        this.c1 = [math.matrix(para_1.b1),math.matrix(para_2.b1),math.matrix(para_1.b1)];

        this.K2 = [math.matrix(para_1.K2),math.matrix(para_2.K2),math.matrix(para_1.K2)];
        this.c2 = [math.matrix(para_1.b2),math.matrix(para_2.b2),math.matrix(para_1.b2)];

        this.L2 = [math.matrix(para_1.L3),math.matrix(para_2.L3),math.matrix(para_1.L3)];
        this.b2 = [math.matrix(para_1.b3),math.matrix(para_2.b3),math.matrix(para_1.b3)];

        this.L3 = [math.matrix(para_1.L4),math.matrix(para_2.L4),math.matrix(para_1.L4)];
        this.b3 = [math.matrix(para_1.b4),math.matrix(para_2.b4),math.matrix(para_1.b4)];

        this.L4 = [math.matrix(para_1.L5),math.matrix(para_2.L5),math.matrix(para_1.L5)];
        this.b4 = [math.matrix(para_1.b5),math.matrix(para_2.b5),math.matrix(para_1.b5)];

        this.L1_n = [];
		this.L2_n = [];
		this.L3_n = [];
		this.L4_n = [];
		this.L5_n = [];
		this.L6_n = [];


	  	this.dot_pos = 6;
		this.dot_num = 3;

		let y1 = 200, y2 = 200, y3 = 200, y4 = 200, y5 = 260, y6 = 350;
		for (let i = 0; i < 15; i++) {this.L1_n.push([520,  y1]);y1 += 40;}

		for (let i = 0; i < 15; i++) {this.L2_n.push([660,  y2]);y2 += 40;}

		for (let i = 0; i < 15; i++) { this.L3_n.push([860, y3]); y3 += 40;}

		for (let i = 0; i < 15; i++) { this.L4_n.push([1000, y4]); y4 += 40;}

		for (let i = 0; i < 10; i++) { this.L5_n.push([1200, y5]); y5 += 50;}

		for (let i = 0; i < 5; i++) { this.L6_n.push([1200, y6]); y6 += 50;}

		this.board_1 = new DrawingBoard({ x: board_config.triple_board.board_1.x,
										y: board_config.triple_board.board_1.y,
										size: board_config.triple_board.board_1.size,
										brush: board_config.triple_board.board_1.brush});

		this.board_2 = new DrawingBoard({ x: board_config.triple_board.board_2.x,
										y: board_config.triple_board.board_2.y,
										size: board_config.triple_board.board_2.size,
										brush: board_config.triple_board.board_2.brush,
										radius: board_config.triple_board.board_2.radius});

		this.board_3 = new DrawingBoard({ x: board_config.triple_board.board_3.x,
										y: board_config.triple_board.board_3.y,
										size: board_config.triple_board.board_3.size,
										brush: board_config.triple_board.board_3.brush});

		this.boards = [this.board_1,this.board_2,this.board_3];

		// Which of the 8 filters to display
        this.filter = 0;
        this.featureBoards = [];

        this.featureBoards_1_no_relu = []; 
        this.featureBoards_1_relu = [];  
        this.featureBoards_1_max_pool = [];
		this.featureBoards_2_no_relu = [];
		this.featureBoards_2_relu = [];
		this.featureBoards_2_max_pool = [];
		this.poolBoards = [];

		let Y = 160;
		for (let i = 0; i < 8; i++) {
			let X1 = 500;
			let X2 = 850;
			let X3 = 1200
			for(let j=0;j<2;j++){
				this.featureBoards_1_no_relu.push(new MatrixBoard({
			        x: X1, y: Y, rows: 26, cols: 26, cellSize: 3,
			        gridLineColor: null, enabled: false
			    }));
			    this.featureBoards_1_relu.push(new MatrixBoard({
			        x: X2, y: Y, rows: 26, cols: 26, cellSize: 3,
			        gridLineColor: null, enabled: false
			    }));
			    this.featureBoards_1_max_pool.push(new MatrixBoard({
			        x: X3, y: Y, rows: 13, cols: 13, cellSize: 5.5,
			        gridLineColor: null, enabled: false
			    }));
				X1 += 80;
				X2 += 80;
				X3 += 80;
			}
		    Y += 80;
		}

		Y = 210;
		for (let i = 0; i < 8; i++) {
			let X1 = 450;
			let X2 = 800;
			let X3 = 1150;
			for(let j=0;j<4;j++){
				this.featureBoards_2_no_relu.push(new MatrixBoard({
			        x: X1, y: Y, rows: 11, cols: 11, cellSize: 5.8,
			        gridLineColor: null, enabled: false
			    }));
				this.featureBoards_2_relu.push(new MatrixBoard({
			        x: X2, y: Y, rows: 11, cols: 11, cellSize: 5.8,
			        gridLineColor: null, enabled: false
			    }));
			    this.featureBoards_2_max_pool.push(new MatrixBoard({
			        x: X3, y: Y, rows: 5, cols: 5, cellSize: 12,
			        gridLineColor: null, enabled: false
			    }));
				X1 += 65;
				X2 += 65;
				X3 += 65;
			}
		    Y += 65;
		}

    }

    draw(show_shadow, show_lines, show_labels) {

    	this.highestIndex = [];
    	this.board_empty = [];

    	this.A2_data_no_relu = [];
    	this.A2_data_relu = [];
        this.A3_data_no_relu = [];
        this.A3_data_relu = [];
        this.A4_data = [];

    	for(let i=0; i<3; i++){

	    	const x = math.reshape(math.flatten(this.boards[i].getInputVector()), [28, 28]).toArray
	            ? math.reshape(math.flatten(this.boards[i].getInputVector()), [28, 28]).toArray()
	            : math.reshape(math.flatten(this.boards[i].getInputVector()), [28, 28]);

	        this.board_empty.push(x.every(row => row.every(v => v === 0)));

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
	        this.conv1 = conv_2d(x, this.K1[i], this.c1[i]);
	        this.convrelu1 = relu(this.conv1);
	        // Max Pooling
	        this.pool1 = max_pool(this.convrelu1);

	        // 2nd Conv Layer
	        this.conv2 = conv_2d(this.pool1, this.K2[i], this.c2[i]);
	        this.convrelu2 = relu(this.conv2);
	        //Max Pooling
	        this.A1 = max_pool(this.convrelu2);

	        // Fully connected Layers
	        const a1 = flatten(this.A1);

	        // 1st Dense Layer
	        this.Z2 = dense(this.L2[i], a1,this.b2[i]);
	        this.A2_data_no_relu.push(this.Z2.toArray());
	        this.A2 = relu(this.Z2);
	        this.A2_data_relu.push(this.A2.toArray());

	        // 2nd Dense Layer
	        this.Z3 = dense(this.L3[i], this.A2,this.b3[i]);
	        this.A3_data_no_relu.push(this.Z3.toArray());
	        this.A3 = relu(this.Z3);
	        this.A3_data_relu.push(this.A3.toArray());

	        // Output Layer
	        this.Z4 = dense(this.L4[i], this.A3,this.b4[i]);
	        this.A4 = softmax(this.Z4);
	        this.A4_data.push(this.A4.toArray());

	        this.highestIndex.push(argmax(this.A4_data[i]));
    	}
    	if(!this.active_conv){
    		push()
			rectMode(CENTER,CENTER);
			shadow(config.shadow.blur, config.shadow.color, config.shadow.x_offset, config.shadow.y_offset, show_shadow);
	  		fill(config.prediction_bar.color);
	  		if((this.highestIndex[0]===0) && (this.highestIndex[1]===4) && (this.highestIndex[2]===0) && (!this.board_empty[1])){
	  			fill("#E00000");
	  		}
	  		stroke(config.prediction_bar.stroke_color);
	  		strokeWeight(config.prediction_bar.stroke_size);
	  		rect(900,440,70,60,20,0,20,20);
	  		if(!this.board_empty[0]){
			    fill(config.prediction_bar.text_color);
			    textSize(50);
	  			noStroke();
			    textAlign(CENTER, CENTER);
			    text(this.highestIndex[0],900,430);
			}
		    pop();

		    push()
			rectMode(CENTER,CENTER);
			shadow(config.shadow.blur, config.shadow.color, config.shadow.x_offset, config.shadow.y_offset, show_shadow);
	  		fill(config.prediction_bar.color);
	  		stroke(config.prediction_bar.stroke_color);
	  		strokeWeight(config.prediction_bar.stroke_size);
	  		rect(975,440,70,60,0,0,20,20);
	  		if(!this.board_empty[1]){
			    fill(config.prediction_bar.text_color);
			    textSize(50);
	  			noStroke();
			    textAlign(CENTER, CENTER);
			    text(this.operators[this.highestIndex[1]],975,430);
			}
		    pop();

		    push()
			rectMode(CENTER,CENTER);
			shadow(config.shadow.blur, config.shadow.color, config.shadow.x_offset, config.shadow.y_offset, show_shadow);
	  		fill(config.prediction_bar.color);
	  		if((this.highestIndex[1]===3) && (this.highestIndex[2] ===0) && (!this.board_empty[1])){
	  			fill("#E00000");
	  		}else if((this.highestIndex[0]===0) && (this.highestIndex[1]===4) && (this.highestIndex[2]===0) && (!this.board_empty[1])){
	  			fill("#E00000");
	  		}
	  		stroke(config.prediction_bar.stroke_color);
	  		strokeWeight(config.prediction_bar.stroke_size);
	  		rect(1050,440,70,60,0,20,20,20);
	  		if(!this.board_empty[2]){
			    fill(config.prediction_bar.text_color);
			    textSize(50);
	  			noStroke();
			    textAlign(CENTER, CENTER);
			    text(this.highestIndex[2],1050,430);
			}
		    pop();

		    push()
			rectMode(CENTER,CENTER);
			shadow(config.shadow.blur, config.shadow.color, config.shadow.x_offset, config.shadow.y_offset, show_shadow);
	  		fill(config.prediction_bar.color);
	  		stroke(config.prediction_bar.stroke_color);
	  		strokeWeight(config.prediction_bar.stroke_size);
	  		rect(1130,440,70,60,5,5,20,20);
	  		if(1){
			    fill(config.prediction_bar.text_color);
			    textSize(50);
	  			noStroke();
			    textAlign(CENTER, CENTER);
			    text("=",1130,430);
			}
		    pop();

		    push();
		    if(this.highestIndex[1]===0){
				this.result = this.highestIndex[0] + this.highestIndex[2]
			}else if(this.highestIndex[1]===1){
				this.result = this.highestIndex[0] - this.highestIndex[2]
			}else if(this.highestIndex[1]===2){
				this.result = this.highestIndex[0] * this.highestIndex[2]
			}else if(this.highestIndex[1]===3){
				this.result = (this.highestIndex[0] / this.highestIndex[2]).toFixed(3);
				if(this.highestIndex[2]===0){
					this.result = "";
				}
			}else if(this.highestIndex[1]===4){
				this.result = this.highestIndex[0] ** this.highestIndex[2]
				if((this.highestIndex[2]===0) && (this.highestIndex[0]===0)){
					this.result = "";
				}
			}
			
			shadow(config.shadow.blur, config.shadow.color, config.shadow.x_offset, config.shadow.y_offset, show_shadow);
	  		fill(config.prediction_bar.color);
	  		stroke(config.prediction_bar.stroke_color);
	  		strokeWeight(config.prediction_bar.stroke_size);
	  		if((!this.board_empty[0]) && (!this.board_empty[1]) && (!this.board_empty[2])){
	  			rect(1180,440-30,textWidth(this.result)*4+50,60,5,50,20,50);
	  		}else{
	  			rect(1180,440-30,50,60,5,50,20,50);
	  		}
	  		if((!this.board_empty[0]) && (!this.board_empty[1]) && (!this.board_empty[2])){
			    fill(config.prediction_bar.text_color);
			    textSize(50);
	  			noStroke();
			    textAlign(LEFT, CENTER);
			    text(this.result,1200,430);
			}
		    pop();

		    // 1st
		    push();
		    if(show_shadow){
		    	shadow(config.backdrop_panels.shadow_blur,
			    config.backdrop_panels.shadow_color,
			    config.backdrop_panels.shadow_x_offset,
			    config.backdrop_panels.shadow_y_offset,
			    show_shadow);
		    }

		    push();
		    stroke(config.backdrop_panels.stroke_color);
		    strokeWeight(config.backdrop_panels.stroke_size);
		    fill(config.backdrop_panels.panels_color);
		    rectMode(CENTER,CENTER);
		    rect(435+2*cos(ang),250+5*sin(ang),100,15,30,2,30,2);
		    pop();

		    push();
		    stroke(config.backdrop_panels.stroke_color);
		    strokeWeight(config.backdrop_panels.stroke_size);
		    fill(config.backdrop_panels.panels_color);
		    rectMode(CENTER,CENTER);
		    rect(630+2*sin(ang),250+5*cos(ang),50,15,2,30,2,30);
		    pop();

		    push();
		    stroke(config.backdrop_panels.stroke_color);
		    strokeWeight(config.backdrop_panels.stroke_size);
		    fill(config.backdrop_panels.panels_color);
		    rectMode(CENTER,CENTER);
		    rect(810+2*sin(ang+2),250+5*cos(ang+3),55,15,2,10,20,30);
		    pop();

		    push();
		    stroke(config.backdrop_panels.stroke_color);
		    strokeWeight(config.backdrop_panels.stroke_size);
		    fill(config.backdrop_panels.panels_color);
		    rectMode(CENTER,CENTER);
		    rect(900+2*sin(ang),360+5*cos(ang+20),15,80,2,2,30,2);
		    pop();

		    pop();

		    // 2nd
		    push();
		    if(show_shadow){
		    	shadow(config.backdrop_panels.shadow_blur,
			    config.backdrop_panels.shadow_color,
			    config.backdrop_panels.shadow_x_offset,
			    config.backdrop_panels.shadow_y_offset,
			    show_shadow);
		    }

		    push();
		    stroke(config.backdrop_panels.stroke_color);
		    strokeWeight(config.backdrop_panels.stroke_size);
		    fill(config.backdrop_panels.panels_color);
		    rectMode(CENTER,CENTER);
		    rect(410+2*sin(ang),470+5*sin(ang),140,15,2,10,2,10);
		    pop();

		    push();
		    stroke(config.backdrop_panels.stroke_color);
		    strokeWeight(config.backdrop_panels.stroke_size);
		    fill(config.backdrop_panels.panels_color);
		    rectMode(CENTER,CENTER);
		    rect(540+2*cos(ang),550+5*cos(ang+20),15,40,2,10,2,10);
		    pop();

		    push();
		    stroke(config.backdrop_panels.stroke_color);
		    strokeWeight(config.backdrop_panels.stroke_size);
		    fill(config.backdrop_panels.panels_color);
		    circle(540+2*sin(ang),590+5*cos(ang+20),20);
		    pop();

		    push();
		    stroke(config.backdrop_panels.stroke_color);
		    strokeWeight(config.backdrop_panels.stroke_size);
		    fill(config.backdrop_panels.panels_color);
		    rectMode(CENTER,CENTER);
		    rect(590+2*sin(ang),590+2*sin(ang),60,15,2,10,2,10);
		    pop();

		    push();
		    stroke(config.backdrop_panels.stroke_color);
		    strokeWeight(config.backdrop_panels.stroke_size);
		    fill(config.backdrop_panels.panels_color);
		    rectMode(CENTER,CENTER);
		    rect(765+2*sin(ang),590+2*sin(ang),55,15,2,10,2,10);
		    pop();

		    push();
		    stroke(config.backdrop_panels.stroke_color);
		    strokeWeight(config.backdrop_panels.stroke_size);
		    fill(config.backdrop_panels.panels_color);
		    rectMode(CENTER,CENTER);
		    rect(930+2*sin(ang+5),590+2*sin(ang+2),50,15,2,20,2,20);
		    pop();

		    push();
		    stroke(config.backdrop_panels.stroke_color);
		    strokeWeight(config.backdrop_panels.stroke_size);
		    fill(config.backdrop_panels.panels_color);
		    circle(980+2*sin(ang),590+5*cos(ang+20),20);
		    pop();

		    push();
		    stroke(config.backdrop_panels.stroke_color);
		    strokeWeight(config.backdrop_panels.stroke_size);
		    fill(config.backdrop_panels.panels_color);
		    rectMode(CENTER,CENTER);
		    rect(980+2*cos(ang),525+5*cos(ang+20),15,90,30,2,30,2);
		    pop();

		    pop();

		    // 3rd
		    push();
		    if(show_shadow){
		    	shadow(config.backdrop_panels.shadow_blur,
			    config.backdrop_panels.shadow_color,
			    config.backdrop_panels.shadow_x_offset,
			    config.backdrop_panels.shadow_y_offset,
			    show_shadow);
		    }

		    push();
		    stroke(config.backdrop_panels.stroke_color);
		    strokeWeight(config.backdrop_panels.stroke_size);
		    fill(config.backdrop_panels.panels_color);
		    rectMode(CENTER,CENTER);
		    rect(435+2*cos(ang),750+5*cos(ang),100,15,30,2,30,2);
		    pop();


		    push();
		    stroke(config.backdrop_panels.stroke_color);
		    strokeWeight(config.backdrop_panels.stroke_size);
		    fill(config.backdrop_panels.panels_color);
		    rectMode(CENTER,CENTER);
		    rect(630+2*sin(ang),750+5*sin(ang),50,15,2,30,2,30);
		    pop();

		    push();
		    stroke(config.backdrop_panels.stroke_color);
		    strokeWeight(config.backdrop_panels.stroke_size);
		    fill(config.backdrop_panels.panels_color);
		    rectMode(CENTER,CENTER);
		    rect(810+2*cos(ang+2),750+5*cos(ang+3),55,15,2,10,20,30);
		    pop();

		    push();
		    stroke(config.backdrop_panels.stroke_color);
		    strokeWeight(config.backdrop_panels.stroke_size);
		    fill(config.backdrop_panels.panels_color);
		    rectMode(CENTER,CENTER);
		    rect(995+2*cos(ang),750+5*cos(ang),70,15,30,2,30,2);
		    pop();

		    push();
		    stroke(config.backdrop_panels.stroke_color);
		    strokeWeight(config.backdrop_panels.stroke_size);
		    fill(config.backdrop_panels.panels_color);
		    circle(1050+2*sin(ang),750+5*cos(ang+20),20);
		    pop();

		    push();
		    stroke(config.backdrop_panels.stroke_color);
		    strokeWeight(config.backdrop_panels.stroke_size);
		    fill(config.backdrop_panels.panels_color);
		    rectMode(CENTER,CENTER);
		    rect(1050+2*cos(ang),605+5*sin(ang+20),15,245,0,15,0,15);
		    pop();


		    pop();

		    if(show_labels){

		    	fill(config.labels.text_color);

		    	/*
				utils/drawings.js/label_text
				label_text(text, text_size, [pos_x , pos_y]);
				*/
				label_text("CNN\nSimple Calculator",25,[(2*1200)/2,250]);
				label_text("Click the layer buttons to explore the inside of each layer.",15,[(2*1200)/2,320]);
			}
    	}
    	///////////////////////////
	    if(this.active_conv){
	    	push();
		    rectMode(CENTER);
		    stroke(config.backdrop_panels.stroke_color);
		    strokeWeight(config.backdrop_panels.stroke_size);
		    shadow(config.backdrop_panels.shadow_blur,
		    config.backdrop_panels.shadow_color,
		    config.backdrop_panels.shadow_x_offset,
		    config.backdrop_panels.shadow_y_offset,
		    show_shadow);

		    fill(config.backdrop_panels.panels_color);
		    rect(750,490,1450,790,40,0,40,0);
		    pop();

		    this.boards[this.current_active_conv].draw();

		    const rawX = this.boards[this.current_active_conv].getRawArray() ? math.reshape(this.boards[this.current_active_conv].getRawArray(), [28, 28]) : x;
	        const empty = rawX.every(row => row.every(v => v === 0));
			if (empty) {
				if(this.current_active_conv_number === 0){
					for (let i = 0; i < 16; i++) {
				        this.featureBoards_1_no_relu[i].clear();
				        this.featureBoards_1_no_relu[i].draw();

				        this.featureBoards_1_relu[i].clear();
				        this.featureBoards_1_relu[i].draw();

				        this.featureBoards_1_max_pool[i].clear();
				        this.featureBoards_1_max_pool[i].draw();
				    }
				}else if(this.current_active_conv_number === 1){
					for (let i = 0; i < 32; i++) {
				        this.featureBoards_2_no_relu[i].clear();
				        this.featureBoards_2_no_relu[i].draw();

				        this.featureBoards_2_relu[i].clear();
				        this.featureBoards_2_relu[i].draw();

				        this.featureBoards_2_max_pool[i].clear();
				        this.featureBoards_2_max_pool[i].draw();
				    }
				}
			} else {
			    const rawconv1 = conv_2d(rawX, this.K1[this.current_active_conv], this.c1[this.current_active_conv]);
			    const rawconvrelu1 = relu(rawconv1);
			    const rawpool1 = max_pool(rawconvrelu1);

			    const rawconv2 = conv_2d(rawpool1, this.K2[this.current_active_conv], this.c2[this.current_active_conv]);
			    const rawconvrelu2 = relu(rawconv2);
			    const rawpool2 = max_pool(rawconvrelu2);

			    if(this.current_active_conv_number === 0){
			    	for (let i = 0; i < 16; i++) {
				    	/*
				    	drawingboard/drawingboard.js

				    	show_map(board, feature_maps, feature_map_index, signed); feature_map_index:Index of the feature map to display;  signed:Whether to use signed-value normalization
				    	*/
				        show_map(this.featureBoards_1_no_relu[i], rawconv1, i,true);
				        show_map(this.featureBoards_1_relu[i], rawconvrelu1, i);
				        show_map(this.featureBoards_1_max_pool[i], rawpool1, i);
				    }
			    }else if(this.current_active_conv_number === 1){
			    	for (let i = 0; i < 32; i++) {
				    	/*
				    	drawingboard/drawingboard.js

				    	show_map(board, feature_maps, feature_map_index, signed); feature_map_index:Index of the feature map to display;  signed:Whether to use signed-value normalization
				    	*/
				        show_map(this.featureBoards_2_no_relu[i],rawconv2, i, true);
				        show_map(this.featureBoards_2_relu[i],rawconvrelu2, i);
				        show_map(this.featureBoards_2_max_pool[i],rawpool2, i);
				    }
			    }
			      
			}
			if(this.current_active_conv_number === 0){
				push();
				if(show_labels){
					noFill();
					stroke(config.labels.shape_color);
					strokeWeight(config.labels.stroke_size);
					rect(480,145,200,670,40,0,40,40);
					rect(830,145,200,670,0,0,40,40);
					rect(1180,145,200,670,0,40,40,40);

					push();
					fill(config.labels.text_color);
			    	/*
					utils/drawings.js/label_text
					label_text(text, text_size, [pos_x , pos_y]);
					*/
					noStroke();
					label_text("Before ReLU\n26x26",15,[(2*480+200)/2,120]);
					label_text("After ReLU\n26x26",15,[(2*830+200)/2,120]);
					label_text("Max Pooling\n13x13",15,[(2*1180+200)/2,120]);
					pop();
				}
				pop();
			}else if(this.current_active_conv_number === 1){
				push();
				if(show_labels){
					noFill();
					stroke(config.labels.shape_color);
					strokeWeight(config.labels.stroke_size);
					rect(440,180,280,580,40,0,40,40);
					rect(790,180,280,580,0,0,40,40);
					rect(1140,180,280,580,0,40,40,40);

					push();
					fill(config.labels.text_color);
			    	/*
					utils/drawings.js/label_text
					label_text(text, text_size, [pos_x , pos_y]);
					*/
					noStroke();
					label_text("Before ReLU\n11x11",15,[(2*480+200)/2,140]);
					label_text("After ReLU\n11x11",15,[(2*830+200)/2,140]);
					label_text("Max Pooling\n5x5",15,[(2*1180+200)/2,140]);
					pop();
				}
				pop();
			}else if(this.current_active_conv_number === 2){
				push();

				shadow(config.shadow.blur, config.shadow.color, config.shadow.x_offset, config.shadow.y_offset, show_shadow);
				stroke(config.hidden_layer.stroke_color);
		  		strokeWeight(config.hidden_layer.stroke_size);
				push();
				fill(config.first_hidden_layer.layer_color);
				rect(470,130,250,680,20,20,20,20);
				pop();
				push();
				fill(config.second_hidden_layer.layer_color);
				rect(800,130,250,680,20,20,20,20);
				pop();

				pop();

				// Connections
				if(!this.board_empty[this.current_active_conv] && show_lines){
					/*
					utils/drawings.js/weights_connections
					*/
					relu_connections(this.L1_n, // pos_array_1
										this.L2_n, // pos_array_2
										this.A2_data_relu[this.current_active_conv], // weights_array
										config.first_connection.active_connection_color, // active_color
										config.first_connection.deactive_connection_color, // inactive_color
										config.first_connection.connection_stroke_size, // storke_size
										0, // min_weight_value
										this.current_active_conv === 1 ? 900:25 // max_weight_value
										);
					weights_connections(this.L2_n, // pos_array_1
										this.L3_n, // pos_array_2
										this.A3_data_no_relu[this.current_active_conv], // weights_array
										config.first_connection.active_connection_color, // active_color
										config.first_connection.deactive_connection_color, // inactive_color
										config.first_connection.connection_stroke_size, // storke_size
										-20, // min_weight_value
										this.current_active_conv === 1 ? 900:25 // max_weight_value
										);
					relu_connections(this.L3_n, // pos_array_1
										this.L4_n, // pos_array_2
										this.A3_data_relu[this.current_active_conv], // weights_array
										config.second_connection.active_connection_color, // active_color
										config.second_connection.deactive_connection_color, // inactive_color
										config.second_connection.connection_stroke_size, // storke_size
										0, // min_weight_value
										0.8 // max_weight_value
										);
					weights_connections(this.L4_n, // pos_array_1
										this.current_active_conv === 1 ? this.L6_n:this.L5_n, // pos_array_2
										this.A4_data[this.current_active_conv], // weights_array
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
						this.A2_data_no_relu[this.current_active_conv], // neurons_array
						config.first_hidden_layer.neuron_stroke_color, // stroke_color
						config.first_hidden_layer.neuron_stroke_size, // stroke_size
						config.first_hidden_layer.min_neuron_color, // min_neuron_color
						config.first_hidden_layer.max_neuron_color, // max_neuron_color
						-11, // min_neuron_value
						this.current_active_conv === 1 ? 900:25, // max_neuron_value
						config.first_hidden_layer.neuron_value_color, // text_color
						this.dot_pos, // dot_pos
						this.dot_num, // dot_num
						[40,30,20,0,20,0], // rect_values
						10, // text_size
						true // with_dots
						);
				neurons(this.L2_n, // pos_array
						this.A2_data_relu[this.current_active_conv], // neurons_array
						config.first_hidden_layer.neuron_stroke_color, // stroke_color
						config.first_hidden_layer.neuron_stroke_size, // stroke_size
						config.first_hidden_layer.min_neuron_color, // min_neuron_color
						config.first_hidden_layer.max_neuron_color, // max_neuron_color
						0, // min_neuron_value
						this.current_active_conv === 1 ? 900:25, // max_neuron_value
						config.first_hidden_layer.neuron_value_color, // text_color
						this.dot_pos, // dot_pos
						this.dot_num, // dot_num
						[40,30,20,0,20,0], // rect_values
						10, // text_size
						true // with_dots
						);

				neurons(this.L3_n, // pos_array
						this.A3_data_no_relu[this.current_active_conv], // neurons_array
						config.second_hidden_layer.neuron_stroke_color, // stroke_color
						config.second_hidden_layer.neuron_stroke_size, // stroke_size
						config.second_hidden_layer.min_neuron_color, // min_neuron_color
						config.second_hidden_layer.max_neuron_color, // max_neuron_color
						-21, // min_neuron_value
						this.current_active_conv === 1 ? 900:25, // max_neuron_value
						config.second_hidden_layer.neuron_value_color, // text_color
						this.dot_pos, // dot_pos
						this.dot_num, // dot_num
						[40,30,0,20,0,20], // rect_values
						10, //text_size,
						true // with_dots
						);
				neurons(this.L4_n, // pos_array
						this.A3_data_relu[this.current_active_conv], // neurons_array
						config.second_hidden_layer.neuron_stroke_color, // stroke_color
						config.second_hidden_layer.neuron_stroke_size, // stroke_size
						config.second_hidden_layer.min_neuron_color, // min_neuron_color
						config.second_hidden_layer.max_neuron_color, // max_neuron_color
						0, // min_neuron_value
						this.current_active_conv === 1 ? 900:25, // max_neuron_value
						config.second_hidden_layer.neuron_value_color, // text_color
						this.dot_pos, // dot_pos
						this.dot_num, // dot_num
						[40,30,0,20,0,20], // rect_values
						10, //text_size,
						true // with_dots
						);
				
				neurons(this.current_active_conv === 1 ? this.L6_n:this.L5_n, // pos_array
						this.A4_data[this.current_active_conv], // neurons_array
						config.output_layer.neuron_stroke_color, // stroke_color
						config.output_layer.neuron_stroke_size, // stroke_size
						config.output_layer.min_neuron_color, // min_neuron_color
						config.output_layer.max_neuron_color, // max_neuron_color
						0, // min_neuron_value
						0.8, // max_neuron_value
						config.output_layer.neuron_value_color, // text_color
						this.dot_pos, // dot_pos
						this.dot_num, // dot_num
						[60,30,5,20,0,20], // rect_values
						15, //text_size,
						false // with_dots
						);
				
				pop();

				if(show_labels){

			    	fill(config.labels.text_color);

			    	/*
					utils/drawings.js/label_text
					label_text(text, text_size, [pos_x , pos_y]);
					*/
			    	label_text("1st\nLinear Layer",13,[(2*475+100)/2,150]);
			    	label_text("After\nReLU",13,[(2*610+100)/2,150]);
			    	label_text("2nd\nLinear Layer",13,[(2*810+100)/2,150]);
			    	label_text("After\nReLU",13,[(2*950+100)/2,150]);
			    	label_text("Output Layer",20,
			    	this.current_active_conv === 1 ? [1200,590]:[1200,750]);
			    	label_text("40 Neurons",15,[(2*470+250)/2,110]);
			    	label_text("40 Neurons",15,[(2*800+250)/2,110]);
			    	label_text("Prediction",20,[(2*1370)/2,500]);
			    }
			    push()
				rectMode(CENTER,CENTER);
				
				shadow(config.shadow.blur, config.shadow.color, config.shadow.x_offset, config.shadow.y_offset, show_shadow);

		  		fill(config.prediction_bar.color);
		  		stroke(config.prediction_bar.stroke_color);
		  		strokeWeight(config.prediction_bar.stroke_size);
		  		rect(1370,440,100,60,20,0,20,20);
		  		if(!empty){
				    fill(config.prediction_bar.text_color);
				    textSize(50);
		  			noStroke();
				    textAlign(CENTER, CENTER);
				    text(this.current_active_conv === 1 ? this.operators[this.highestIndex[this.current_active_conv]]:this.highestIndex[this.current_active_conv],1370,430);
				}
			    pop();

			}

	    }
	    
	    if(!(this.active_conv)){
	    	this.board_1.draw();
			this.board_2.draw();
			this.board_3.draw();  
	    } 
    }
}
