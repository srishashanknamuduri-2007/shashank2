let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

if(Notification.permission !== "granted"){
Notification.requestPermission();
}

function saveTasks(){
localStorage.setItem("tasks", JSON.stringify(tasks));
}

function updateStats(){

let completed = tasks.filter(t=>t.completed).length;
let total = tasks.length;

document.getElementById("stats").innerText =
`Completed ${completed}/${total}`;

let percent = total ? (completed/total)*100 : 0;

document.getElementById("progressBar").style.width =
percent+"%";

updateChart(completed,total-completed);
}

function displayTasks(filter="all"){

let list=document.getElementById("taskList");
list.innerHTML="";

tasks.forEach((task,index)=>{

if(filter==="completed" && !task.completed) return;
if(filter==="pending" && task.completed) return;

let li=document.createElement("li");

if(task.completed) li.classList.add("completed");
li.classList.add(task.priority.toLowerCase());

li.innerHTML=`
<div>
<b>${task.name}</b><br>
📁 ${task.category || "General"}<br>
📅 ${task.deadline || ""}
</div>

<div>
<button onclick="toggleComplete(${index})">✔</button>
<button onclick="deleteTask(${index})">❌</button>
</div>
`;

list.appendChild(li);

});

updateStats();
}

function addTask(){

let name=document.getElementById("taskInput").value;
let priority=document.getElementById("priority").value;
let deadline=document.getElementById("deadline").value;
let category=document.getElementById("category").value;

if(name==="") return;

tasks.push({
name,
priority,
deadline,
category,
completed:false
});

scheduleReminder(name,deadline);

saveTasks();
displayTasks();

document.getElementById("taskInput").value="";
}

function toggleComplete(index){

tasks[index].completed=!tasks[index].completed;

saveTasks();
displayTasks();
}

function deleteTask(index){

tasks.splice(index,1);

saveTasks();
displayTasks();
}

function filterTasks(type){
displayTasks(type);
}

document.getElementById("search").addEventListener("input",function(){

let value=this.value.toLowerCase();

let filtered=tasks.filter(t =>
t.name.toLowerCase().includes(value)
);

let list=document.getElementById("taskList");
list.innerHTML="";

filtered.forEach(task=>{
let li=document.createElement("li");
li.innerHTML=`<b>${task.name}</b>`;
list.appendChild(li);
});

});

document.getElementById("darkModeBtn").onclick=function(){
document.body.classList.toggle("dark-mode");
};

function scheduleReminder(taskName,date){

if(!date) return;

let deadline=new Date(date).getTime();
let now=Date.now();

let diff=deadline-now;

if(diff>0){

setTimeout(()=>{
new Notification("Task Reminder 🔔",{
body:taskName
});
},diff);

}

}

let chart;

function updateChart(done,pending){

let ctx=document.getElementById("taskChart");

if(chart) chart.destroy();

chart=new Chart(ctx,{
type:"doughnut",
data:{
labels:["Completed","Pending"],
datasets:[{
data:[done,pending],
backgroundColor:["#22c55e","#ef4444"]
}]
}
});

}

displayTasks();