// Keep the story separate from the consequences. Some choices have no downside.
function decision(story,benefit,cost){
 const line=(kind,label,copy)=>copy?'<span class="outcome '+kind+'"><span class="srDecision">'+label+'</span>'+copy+'</span>':''
 return '<span class="decision">'+(story?'<span class="reason">'+story+'</span>':'')+
  line('benefit','收益，',benefit)+line('cost','代价，',cost)+'</span>'
}
