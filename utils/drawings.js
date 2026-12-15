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