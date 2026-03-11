const rooms={};


const PORT = process.env.PORT || 3000;
server.listen(PORT,()=>{
    console.log("Server running on port " + PORT);
});


const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

function generateCode(){
const chars="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
let code="";
for(let i=0;i<5;i++){
code+=chars[Math.floor(Math.random()*chars.length)];
}
return code;
}

io.on("connection",(socket)=>{

    socket.on("typing",()=>{
socket.to(socket.room).emit("typing",socket.username);
});

socket.on("stopTyping",()=>{
socket.to(socket.room).emit("stopTyping");
});

socket.on("createRoom",(username,callback)=>{

const room=generateCode();

socket.join(room);
socket.username=username;
socket.room=room;

callback(room);

io.to(room).emit("system",username+" created the room");

});

socket.on("joinRoom",({room,username})=>{

socket.join(room);

socket.username=username;
socket.room=room;

if(!rooms[room]) rooms[room]=0;

rooms[room]++;

io.to(room).emit("userCount",rooms[room]);

io.to(room).emit("system",username+" joined the room");


});
socket.on("message",(msg)=>{

io.to(socket.room).emit("message",{
user:socket.username,
text:msg
});

});

});

server.listen(3000,()=>{
console.log("Server running http://localhost:3000");
});



socket.on("disconnect",()=>{

if(socket.room && rooms[socket.room]){

rooms[socket.room]--;

io.to(socket.room).emit("userCount",rooms[socket.room]);

}

});