'use strict'
const {createServer}=require('node:http')
const {getCache}=require('@vercel/functions')
const {attachRooms}=require('../BULKER_SUCKER/rooms')
const server=createServer((req,res)=>{
 res.writeHead(426,{'Cache-Control':'no-store','Upgrade':'websocket'})
 res.end('WebSocket required')
})
// Resolve the runtime cache within the current invocation.
const cache=()=>getCache({namespace:'bulker-duels-v1'})
attachRooms(server,{cache:{
 get:key=>cache().get(key),
 set:(key,value,options)=>cache().set(key,value,options)
}})
module.exports=server
