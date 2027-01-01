function weights_connections(pos_array_1,pos_array_2,weights_array,active_color,inactive_color,stroke_size,min_weight_value,max_weight_value){
	push();
	for(let i=0;i<pos_array_2.length;i++){
	  for(let j=0;j<pos_array_1.length;j++){
	    let c = map(weights_array[i][0],min_weight_value,max_weight_value,0,1);
	    stroke(
		    lerpColor(
		        color(inactive_color),
		        color(active_color),
		        c
		    )
		);
	    strokeWeight(stroke_size);
	    line(pos_array_1[j][0],pos_array_1[j][1],pos_array_2[i][0],pos_array_2[i][1]);
	  }
	}
	pop();
}

function relu_connections(pos_array_1,pos_array_2,weights_array,active_color,inactive_color,stroke_size,min_weight_value,max_weight_value){
	push();
	for(let i=0;i<pos_array_2.length;i++){
	    if(weights_array[i][0] === 0){
	    	stroke(inactive_color);
	    }else{
	    	stroke(active_color)
	    }
	    strokeWeight(stroke_size);
	    line(pos_array_1[i][0],pos_array_1[i][1],pos_array_2[i][0],pos_array_2[i][1]);
	}
	pop();
}


function neurons(pos_array,
	neurons_array,
	stroke_color,
	stroke_size,
	min_neuron_color,
	max_neuron_color,
	min_neuron_value,
	max_neuron_value,
	text_color,
	dot_pos,
	dot_num,
	rect_values,
	text_size,
	with_dots){
	push();
	for(let i=0;i<pos_array.length;i++){
		if((i>=dot_pos) && i<=(dot_pos+dot_num-1) && (with_dots)){
			stroke(color(stroke_color));
			strokeWeight(stroke_size);
			fill(0);
			circle(pos_array[i][0],pos_array[i][1],10)
		}else{
			rectMode(CENTER,CENTER);
			let c = map(neurons_array[i],min_neuron_value,max_neuron_value,0,1);
			stroke(color(stroke_color));
			strokeWeight(stroke_size);
			fill(
			    lerpColor(
			        color(min_neuron_color),
			        color(max_neuron_color),
			        c
			    )
			);
			rect(pos_array[i][0],pos_array[i][1],
				rect_values[0],rect_values[1],rect_values[2],rect_values[3],rect_values[4],rect_values[5]);
			push();
			noStroke();
			textSize(text_size);
			textAlign(CENTER, CENTER);
			fill(color(text_color));
			text(neurons_array[i][0].toFixed(2),pos_array[i][0],pos_array[i][1]);
			pop();
		}
	}
	pop();
}

function label_text(tex,text_size,pos){
	push();
	textSize(text_size);
	textAlign(CENTER, CENTER);
	text(tex,pos[0],pos[1]);
	pop();
}

// Shadow Function

function shadow(blur,shadow_color,x_offset,y_offset,show){
  if(show){
    drawingContext.shadowBlur = blur;
    drawingContext.shadowColor = color(shadow_color);
    drawingContext.shadowOffsetX = x_offset;
    drawingContext.shadowOffsetY = y_offset;
  }
  
}