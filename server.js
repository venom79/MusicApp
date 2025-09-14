const express = require('express');
const path = require("path");
const app = express();

// Middleware
app.use(express.json());

// Serve frontend
app.use(express.static(path.join(__dirname, "public")));

app.get('/',(req,res)=>{
    res.send("hello world!");
})

app.listen(8080,(req,res)=>{
    console.log("server started on http://localhost:8080/");
})