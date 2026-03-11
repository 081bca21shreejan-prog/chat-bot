const socket = io();

/* =========================
CREATE ROOM
========================= */

function createRoom(){

const name=document.getElementById("createName").value.trim();

if(!name) return;

socket.emit("createRoom",name,(room)=>{

localStorage.setItem("room",room);
localStorage.setItem("username",name);

window.location="chat.html";

});

}

/* =========================
JOIN ROOM
========================= */

function joinRoom(){

const name=document.getElementById("joinName").value.trim();
const room=document.getElementById("roomCode").value.trim();

if(!name || !room) return;

localStorage.setItem("room",room);
localStorage.setItem("username",name);

window.location="chat.html";

}

/* =========================
CHAT PAGE
========================= */

if(window.location.pathname.includes("chat.html")){

const room=localStorage.getItem("room");
const username=localStorage.getItem("username");

document.getElementById("roomDisplay").innerText="Room: "+room;

socket.emit("joinRoom",{room,username});

const userColors={};

function getColor(user){

if(!userColors[user]){

const colors=[
"#ff6b6b",
"#4dabf7",
"#69db7c",
"#b197fc",
"#ffa94d",
"#63e6be",
"#ffd43b"
];

userColors[user]=colors[Math.floor(Math.random()*colors.length)];

}

return userColors[user];

}

/* =========================
TIME FORMAT
========================= */

function getTime(){

const now=new Date();

return now.toLocaleTimeString([],{
hour:'2-digit',
minute:'2-digit'
});

}

/* =========================
RECEIVE MESSAGE
========================= */

socket.on("message",(data)=>{

const messages=document.getElementById("messages");

const div=document.createElement("div");

div.className="message";

div.innerHTML=`
<span style="color:${getColor(data.user)}; font-weight:bold;">
${data.user}
</span>
<span class="text">: ${data.text}</span>
<span class="time">${getTime()}</span>
`;

const shouldScroll =
messages.scrollTop + messages.clientHeight >= messages.scrollHeight - 50;

messages.appendChild(div);

if(shouldScroll){
messages.scrollTop=messages.scrollHeight;
}

});

/* =========================
SYSTEM MESSAGE
========================= */

socket.on("system",(msg)=>{

const messages=document.getElementById("messages");

const div=document.createElement("div");

div.className="system";
div.innerText=msg;

messages.appendChild(div);

messages.scrollTop=messages.scrollHeight;

});

/* =========================
SHIFT + ENTER SUPPORT
========================= */

const input=document.getElementById("messageInput");

input.addEventListener("keydown",(e)=>{

if(e.key==="Enter" && !e.shiftKey){

e.preventDefault();

sendMessage();

}

});

}

/* =========================
SEND MESSAGE
========================= */

function sendMessage(){

const input=document.getElementById("messageInput");

const msg=input.value.trim();

if(!msg) return;

socket.emit("message",msg);

input.value="";

}

/* =========================
COPY ROOM
========================= */

function copyRoom(){

const room=localStorage.getItem("room");

navigator.clipboard.writeText(room);

alert("Room code copied!");

}

let typingTimeout;

const input=document.getElementById("messageInput");

input.addEventListener("input",()=>{

socket.emit("typing");

clearTimeout(typingTimeout);

typingTimeout=setTimeout(()=>{
socket.emit("stopTyping");
},1000);

});

socket.on("typing",(user)=>{

document.getElementById("typing").innerText=user+" is typing...";

});

socket.on("stopTyping",()=>{

document.getElementById("typing").innerText="";

});

socket.on("userCount",(count)=>{

document.getElementById("onlineCount").innerText=
count+" users online";

});

socket.emit("message",msg);