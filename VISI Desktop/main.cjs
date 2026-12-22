const {app,BrowserWindow,session}=require('electron')
const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
let server
app.whenReady().then(()=>{
 const root=path.join(__dirname,'dist')
 server=http.createServer((req,res)=>{
  let name;try{name=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}catch{return res.writeHead(400).end()}
  const file=path.resolve(root,'.'+(name==='/'?'/index.html':name))
  if(!file.startsWith(root+path.sep))return res.writeHead(403).end()
  const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'}
  fs.readFile(file,(err,data)=>{if(err)return res.writeHead(404).end();res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(data)})
 })
 server.listen(0,'127.0.0.1',()=>{
  const origin=`http://127.0.0.1:${server.address().port}`
  session.defaultSession.setPermissionRequestHandler((contents,permission,callback,details)=>callback(permission==='media'&&contents.getURL().startsWith(origin+'/')&&(!details.mediaTypes||details.mediaTypes.every(t=>t==='audio'))))
  const win=new BrowserWindow({width:1300,height:900,backgroundColor:'#10121b',title:'VISI Voice',webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true}})
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
  win.webContents.on('will-navigate',(event,url)=>{if(!url.startsWith(origin+'/'))event.preventDefault()})
  win.loadURL(origin+'/')
 })
})
app.on('window-all-closed',()=>{server?.close();app.quit()})
