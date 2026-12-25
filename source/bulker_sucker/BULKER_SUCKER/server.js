'use strict'
const http=require('node:http'),fs=require('node:fs'),os=require('node:os'),path=require('node:path')
let game=fs.readFileSync(path.join(__dirname,'BULKER_SUCKER.html'))
const port=Number(process.env.PORT||process.env.BULK_PORT)||8765
const server=http.createServer((req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 if(req.method!=='GET'||req.url!=='/'){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','X-Frame-Options':'DENY'})
 res.end(game)
})
const rooms=require('./rooms').attachRooms(server)
server.replaceBuild=(html,rules)=>{
 if(!Buffer.isBuffer(html)||typeof rules?.tick!=='function'||typeof rules?.start!=='function')throw Error('Invalid build')
 if(!rooms.replaceRules(rules))return false
 game=html
 return true
}
module.exports=server
server.listen(port,process.env.BULK_HOST||'0.0.0.0',()=>{
console.log('BULKER SUCKER   |   Local network server\nThis computer: http://127.0.0.1:'+port)
for(let list of Object.values(os.networkInterfaces()))for(let a of list)if(a.family==='IPv4'&&!a.internal)console.log('LAN: http://'+a.address+':'+port)
console.log('Keep this window open while playing. Press Ctrl+C to stop.')})
