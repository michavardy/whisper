import WebSocket from "ws";
import assert from "assert";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import path from 'path';
import qrcode from "qrcode-terminal";



dotenv.config({ path: path.resolve(__dirname, '.env') });
const JWT_SECRET = process.env.JWT_SECRET || "secret";
console.log("JWT_SECRET:", JWT_SECRET );
const ACCESS_TOKEN_EXPIRE_MINUTES = parseInt(process.env.ACCESS_TOKEN_EXPIRE_MINUTES || "30");
const ws = new WebSocket("ws://server:8083");
const exampleEmail = "michavardy@gmail.com"
const exampleName = "micha"

function createTestToken(email: string){
    const payload = {sub:email}
    return jwt.sign(payload, JWT_SECRET, {algorithm:"HS256", expiresIn:`${ACCESS_TOKEN_EXPIRE_MINUTES}m`})
}

const token = createTestToken(exampleEmail);

ws.on("open", () => {
    console.log("connected to server");
    //authenticate
    ws.send(JSON.stringify({
        action:"auth",
        token, 
        email:exampleEmail
    }))
    
    // get qr code
    ws.send(JSON.stringify({
        action:"getQR",
        name:exampleName,
        email:exampleEmail
    }))

})
ws.on("message", (data) => {
    const msg = data.toString();
    const parsed = JSON.parse(msg);
    console.log(`recieved from server: ${JSON.stringify(parsed)}`)


    if (parsed?.message ==="authenticated")
        console.log(`successfully authenticated`)

    if (parsed?.action === "statusUpdate"){
        if (parsed.status === "open"){
            console.log(`${exampleEmail}-${exampleName} is connected`)
        }
        if (parsed.status === "close"){
            console.log(`${exampleEmail}-${exampleName} is disconnected`)
        }
    }

    if (parsed?.action === "emitQR"){
        qrcode.generate(parsed.qr, { small: true });
        console.log(`scan this to log in`)
    }

})


//console.log("Test passed ✅");

